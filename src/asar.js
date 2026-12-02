'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Aligns a byte length upward to the next 4-byte boundary (Chromium Pickle alignment).
 */
function align4(n) {
  return (n + 3) & ~3;
}

/**
 * Reads and parses the JSON directory header and payload byte offset of an ASAR archive.
 */
function readAsarHeader(asarPath) {
  const fd = fs.openSync(asarPath, 'r');
  try {
    const prefix = Buffer.alloc(16);
    const bytesRead = fs.readSync(fd, prefix, 0, 16, 0);
    if (bytesRead < 16) {
      throw new Error(`Invalid ASAR file (too small): ${asarPath}`);
    }
    const headerSize = prefix.readUInt32LE(4);
    const strLen = prefix.readUInt32LE(12);
    const strBuf = Buffer.alloc(strLen);
    fs.readSync(fd, strBuf, 0, strLen, 16);
    const header = JSON.parse(strBuf.toString('utf8'));
    const payloadOffset = 8 + headerSize;
    return { header, payloadOffset };
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * Walks an ASAR header tree, invoking `visitor(relPath, node)` for every file entry.
 */
function walkAsarTree(node, visitor, prefix = '') {
  if (node && node.files && typeof node.files === 'object') {
    for (const [name, child] of Object.entries(node.files)) {
      const nextPath = prefix ? `${prefix}/${name}` : name;
      walkAsarTree(child, visitor, nextPath);
    }
  } else if (node) {
    visitor(prefix, node);
  }
}

/**
 * Looks up an entry inside an ASAR header tree by POSIX relative path.
 */
function findAsarEntry(header, relPath) {
  const parts = relPath.replace(/^\/+/, '').split('/').filter(Boolean);
  let cur = header;
  for (const part of parts) {
    if (!cur || !cur.files || !(part in cur.files)) {
      return null;
    }
    cur = cur.files[part];
  }
  return cur;
}

/**
 * Reads a single packed file from an ASAR archive as a Buffer.
 */
function readFileFromAsar(asarPath, relPath) {
  const { header, payloadOffset } = readAsarHeader(asarPath);
  const entry = findAsarEntry(header, relPath);
  if (!entry || entry.files) {
    throw new Error(`Entry not found in ASAR: ${relPath}`);
  }
  if (entry.unpacked) {
    const unpackedPath = path.join(`${asarPath}.unpacked`, relPath);
    return fs.readFileSync(unpackedPath);
  }
  const size = Number(entry.size || 0);
  const offset = payloadOffset + Number(entry.offset || 0);
  const buf = Buffer.alloc(size);
  if (size > 0) {
    const fd = fs.openSync(asarPath, 'r');
    try {
      fs.readSync(fd, buf, 0, size, offset);
    } finally {
      fs.closeSync(fd);
    }
  }
  return buf;
}

/**
 * Serializes a Chromium Pickle + JSON ASAR header and writes a complete ASAR archive
 * from an existing ASAR source while applying in-memory file replacements.
 *
 * Unpacked entries (`entry.unpacked === true`) and executable flags are preserved
 * without touching `app.asar.unpacked`.
 */
function rewriteAsarWithPatches(srcAsarPath, destAsarPath, replacements) {
  const { header, payloadOffset } = readAsarHeader(srcAsarPath);
  const replacementMap = replacements instanceof Map
    ? replacements
    : new Map(Object.entries(replacements));

  const filesToCopy = [];
  let nextOffset = 0;

  function cloneTree(node, prefix = '') {
    if (node && node.files && typeof node.files === 'object') {
      const outFiles = {};
      for (const name of Object.keys(node.files)) {
        const childPath = prefix ? `${prefix}/${name}` : name;
        outFiles[name] = cloneTree(node.files[name], childPath);
      }
      return { files: outFiles };
    }

    const cloned = { ...node };
    if (cloned.unpacked) {
      return cloned;
    }

    if (replacementMap.has(prefix)) {
      const raw = replacementMap.get(prefix);
      const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(String(raw), 'utf8');
      cloned.size = buf.length;
      cloned.offset = String(nextOffset);
      // Drop stale integrity metadata if present; fuses here have integrity validation off.
      delete cloned.integrity;
      filesToCopy.push({ kind: 'buffer', buf });
      nextOffset += buf.length;
      return cloned;
    }

    const origSize = Number(cloned.size || 0);
    const origOffset = payloadOffset + Number(cloned.offset || 0);
    cloned.offset = String(nextOffset);
    filesToCopy.push({ kind: 'slice', srcOffset: origOffset, size: origSize });
    nextOffset += origSize;
    return cloned;
  }

  const newHeader = cloneTree(header);
  const headerJsonBuf = Buffer.from(JSON.stringify(newHeader), 'utf8');
  const rawStrLen = headerJsonBuf.length;
  const alignedStrLen = align4(rawStrLen);
  const padLen = alignedStrLen - rawStrLen;

  const preamble = Buffer.alloc(16);
  preamble.writeUInt32LE(4, 0);
  preamble.writeUInt32LE(alignedStrLen + 8, 4);
  preamble.writeUInt32LE(alignedStrLen + 4, 8);
  preamble.writeUInt32LE(rawStrLen, 12);

  const tmpPath = `${destAsarPath}.tmp.${process.pid}`;
  const srcFd = fs.openSync(srcAsarPath, 'r');
  const dstFd = fs.openSync(tmpPath, 'w');
  try {
    fs.writeSync(dstFd, preamble);
    fs.writeSync(dstFd, headerJsonBuf);
    if (padLen > 0) {
      fs.writeSync(dstFd, Buffer.alloc(padLen));
    }

    const chunkBuf = Buffer.allocUnsafe(1024 * 1024);
    for (const item of filesToCopy) {
      if (item.kind === 'buffer') {
        if (item.buf.length > 0) {
          fs.writeSync(dstFd, item.buf);
        }
      } else if (item.size > 0) {
        let remaining = item.size;
        let curOffset = item.srcOffset;
        while (remaining > 0) {
          const toRead = Math.min(remaining, chunkBuf.length);
          const read = fs.readSync(srcFd, chunkBuf, 0, toRead, curOffset);
          if (read <= 0) {
            throw new Error(`Unexpected EOF reading ASAR payload at offset ${curOffset}`);
          }
          fs.writeSync(dstFd, chunkBuf, 0, read);
          curOffset += read;
          remaining -= read;
        }
      }
    }
  } finally {
    fs.closeSync(srcFd);
    fs.closeSync(dstFd);
  }

  fs.renameSync(tmpPath, destAsarPath);
}

/**
 * Packs an in-memory map of `{ 'rel/path': Buffer|string }` into a brand-new ASAR file.
 * Useful for tests and standalone builds.
 */
function packAsarFromMap(fileMap, destAsarPath) {
  const entries = fileMap instanceof Map ? [...fileMap.entries()] : Object.entries(fileMap);
  const root = { files: {} };
  const buffers = [];
  let offset = 0;

  for (const [rawPath, content] of entries) {
    const parts = rawPath.replace(/^\/+/, '').split('/').filter(Boolean);
    let cur = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const dir = parts[i];
      if (!cur.files[dir]) {
        cur.files[dir] = { files: {} };
      }
      cur = cur.files[dir];
    }
    const buf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
    cur.files[parts[parts.length - 1]] = {
      size: buf.length,
      offset: String(offset),
    };
    buffers.push(buf);
    offset += buf.length;
  }

  const headerJsonBuf = Buffer.from(JSON.stringify(root), 'utf8');
  const rawStrLen = headerJsonBuf.length;
  const alignedStrLen = align4(rawStrLen);
  const preamble = Buffer.alloc(16);
  preamble.writeUInt32LE(4, 0);
  preamble.writeUInt32LE(alignedStrLen + 8, 4);
  preamble.writeUInt32LE(alignedStrLen + 4, 8);
  preamble.writeUInt32LE(rawStrLen, 12);

  const fd = fs.openSync(destAsarPath, 'w');
  try {
    fs.writeSync(fd, preamble);
    fs.writeSync(fd, headerJsonBuf);
    if (alignedStrLen > rawStrLen) {
      fs.writeSync(fd, Buffer.alloc(alignedStrLen - rawStrLen));
    }
    for (const buf of buffers) {
      if (buf.length > 0) {
        fs.writeSync(fd, buf);
      }
    }
  } finally {
    fs.closeSync(fd);
  }
}

module.exports = {
  align4,
  readAsarHeader,
  walkAsarTree,
  findAsarEntry,
  readFileFromAsar,
  rewriteAsarWithPatches,
  packAsarFromMap,
};
