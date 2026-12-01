import { A as AstroError, E as ExpectedImage, L as LocalImageUsedWrongly, M as MissingImageDimension, U as UnsupportedImageFormat, I as IncompatibleDescriptorOptions, a as UnsupportedImageConversion, t as toStyleString, N as NoImageMetadata, F as FailedToFetchRemoteImageDimensions, b as ExpectedImageOptions, c as ExpectedNotESMImage, d as InvalidImageService, e as createComponent, f as ImageMissingAlt, m as maybeRenderHead, g as addAttribute, s as spreadAttributes, r as renderTemplate, h as createAstro, i as ExperimentalFontsNotEnabled, j as FontFamilyNotFound, u as unescapeHTML, k as renderScript, l as renderSlot, n as renderHead, o as renderComponent, p as Fragment } from './astro/server_DfV6pN-K.mjs';
import 'kleur/colors';
import { joinPaths, isRemotePath } from '@astrojs/internal-helpers/path';
import { isRemoteAllowed } from '@astrojs/internal-helpers/remote';
import * as mime from 'mrmime';
import 'clsx';
/* empty css                         */
import '../renderers.mjs';

const VALID_SUPPORTED_FORMATS = [
  "jpeg",
  "jpg",
  "png",
  "tiff",
  "webp",
  "gif",
  "svg",
  "avif"
];
const DEFAULT_OUTPUT_FORMAT = "webp";
const DEFAULT_HASH_PROPS = [
  "src",
  "width",
  "height",
  "format",
  "quality",
  "fit",
  "position"
];

const DEFAULT_RESOLUTIONS = [
  640,
  // older and lower-end phones
  750,
  // iPhone 6-8
  828,
  // iPhone XR/11
  960,
  // older horizontal phones
  1080,
  // iPhone 6-8 Plus
  1280,
  // 720p
  1668,
  // Various iPads
  1920,
  // 1080p
  2048,
  // QXGA
  2560,
  // WQXGA
  3200,
  // QHD+
  3840,
  // 4K
  4480,
  // 4.5K
  5120,
  // 5K
  6016
  // 6K
];
const LIMITED_RESOLUTIONS = [
  640,
  // older and lower-end phones
  750,
  // iPhone 6-8
  828,
  // iPhone XR/11
  1080,
  // iPhone 6-8 Plus
  1280,
  // 720p
  1668,
  // Various iPads
  2048,
  // QXGA
  2560
  // WQXGA
];
const getWidths = ({
  width,
  layout,
  breakpoints = DEFAULT_RESOLUTIONS,
  originalWidth
}) => {
  const smallerThanOriginal = (w) => !originalWidth || w <= originalWidth;
  if (layout === "full-width") {
    return breakpoints.filter(smallerThanOriginal);
  }
  if (!width) {
    return [];
  }
  const doubleWidth = width * 2;
  const maxSize = originalWidth ? Math.min(doubleWidth, originalWidth) : doubleWidth;
  if (layout === "fixed") {
    return originalWidth && width > originalWidth ? [originalWidth] : [width, maxSize];
  }
  if (layout === "constrained") {
    return [
      // Always include the image at 1x and 2x the specified width
      width,
      doubleWidth,
      ...breakpoints
    ].filter((w) => w <= maxSize).sort((a, b) => a - b);
  }
  return [];
};
const getSizesAttribute = ({
  width,
  layout
}) => {
  if (!width || !layout) {
    return void 0;
  }
  switch (layout) {
    // If screen is wider than the max size then image width is the max size,
    // otherwise it's the width of the screen
    case "constrained":
      return `(min-width: ${width}px) ${width}px, 100vw`;
    // Image is always the same width, whatever the size of the screen
    case "fixed":
      return `${width}px`;
    // Image is always the width of the screen
    case "full-width":
      return `100vw`;
    case "none":
    default:
      return void 0;
  }
};

function isESMImportedImage(src) {
  return typeof src === "object" || typeof src === "function" && "src" in src;
}
function isRemoteImage(src) {
  return typeof src === "string";
}
async function resolveSrc(src) {
  if (typeof src === "object" && "then" in src) {
    const resource = await src;
    return resource.default ?? resource;
  }
  return src;
}

function isLocalService(service) {
  if (!service) {
    return false;
  }
  return "transform" in service;
}
function parseQuality(quality) {
  let result = parseInt(quality);
  if (Number.isNaN(result)) {
    return quality;
  }
  return result;
}
const sortNumeric = (a, b) => a - b;
const baseService = {
  validateOptions(options) {
    if (!options.src || !isRemoteImage(options.src) && !isESMImportedImage(options.src)) {
      throw new AstroError({
        ...ExpectedImage,
        message: ExpectedImage.message(
          JSON.stringify(options.src),
          typeof options.src,
          JSON.stringify(options, (_, v) => v === void 0 ? null : v)
        )
      });
    }
    if (!isESMImportedImage(options.src)) {
      if (options.src.startsWith("/@fs/") || !isRemotePath(options.src) && !options.src.startsWith("/")) {
        throw new AstroError({
          ...LocalImageUsedWrongly,
          message: LocalImageUsedWrongly.message(options.src)
        });
      }
      let missingDimension;
      if (!options.width && !options.height) {
        missingDimension = "both";
      } else if (!options.width && options.height) {
        missingDimension = "width";
      } else if (options.width && !options.height) {
        missingDimension = "height";
      }
      if (missingDimension) {
        throw new AstroError({
          ...MissingImageDimension,
          message: MissingImageDimension.message(missingDimension, options.src)
        });
      }
    } else {
      if (!VALID_SUPPORTED_FORMATS.includes(options.src.format)) {
        throw new AstroError({
          ...UnsupportedImageFormat,
          message: UnsupportedImageFormat.message(
            options.src.format,
            options.src.src,
            VALID_SUPPORTED_FORMATS
          )
        });
      }
      if (options.widths && options.densities) {
        throw new AstroError(IncompatibleDescriptorOptions);
      }
      if (options.src.format === "svg") {
        options.format = "svg";
      }
      if (options.src.format === "svg" && options.format !== "svg" || options.src.format !== "svg" && options.format === "svg") {
        throw new AstroError(UnsupportedImageConversion);
      }
    }
    if (!options.format) {
      options.format = DEFAULT_OUTPUT_FORMAT;
    }
    if (options.width) options.width = Math.round(options.width);
    if (options.height) options.height = Math.round(options.height);
    if (options.layout && options.width && options.height) {
      options.fit ??= "cover";
      delete options.layout;
    }
    if (options.fit === "none") {
      delete options.fit;
    }
    return options;
  },
  getHTMLAttributes(options) {
    const { targetWidth, targetHeight } = getTargetDimensions(options);
    const {
      src,
      width,
      height,
      format,
      quality,
      densities,
      widths,
      formats,
      layout,
      priority,
      fit,
      position,
      ...attributes
    } = options;
    return {
      ...attributes,
      width: targetWidth,
      height: targetHeight,
      loading: attributes.loading ?? "lazy",
      decoding: attributes.decoding ?? "async"
    };
  },
  getSrcSet(options) {
    const { targetWidth, targetHeight } = getTargetDimensions(options);
    const aspectRatio = targetWidth / targetHeight;
    const { widths, densities } = options;
    const targetFormat = options.format ?? DEFAULT_OUTPUT_FORMAT;
    let transformedWidths = (widths ?? []).sort(sortNumeric);
    let imageWidth = options.width;
    let maxWidth = Infinity;
    if (isESMImportedImage(options.src)) {
      imageWidth = options.src.width;
      maxWidth = imageWidth;
      if (transformedWidths.length > 0 && transformedWidths.at(-1) > maxWidth) {
        transformedWidths = transformedWidths.filter((width) => width <= maxWidth);
        transformedWidths.push(maxWidth);
      }
    }
    transformedWidths = Array.from(new Set(transformedWidths));
    const {
      width: transformWidth,
      height: transformHeight,
      ...transformWithoutDimensions
    } = options;
    let allWidths = [];
    if (densities) {
      const densityValues = densities.map((density) => {
        if (typeof density === "number") {
          return density;
        } else {
          return parseFloat(density);
        }
      });
      const densityWidths = densityValues.sort(sortNumeric).map((density) => Math.round(targetWidth * density));
      allWidths = densityWidths.map((width, index) => ({
        width,
        descriptor: `${densityValues[index]}x`
      }));
    } else if (transformedWidths.length > 0) {
      allWidths = transformedWidths.map((width) => ({
        width,
        descriptor: `${width}w`
      }));
    }
    return allWidths.map(({ width, descriptor }) => {
      const height = Math.round(width / aspectRatio);
      const transform = { ...transformWithoutDimensions, width, height };
      return {
        transform,
        descriptor,
        attributes: {
          type: `image/${targetFormat}`
        }
      };
    });
  },
  getURL(options, imageConfig) {
    const searchParams = new URLSearchParams();
    if (isESMImportedImage(options.src)) {
      searchParams.append("href", options.src.src);
    } else if (isRemoteAllowed(options.src, imageConfig)) {
      searchParams.append("href", options.src);
    } else {
      return options.src;
    }
    const params = {
      w: "width",
      h: "height",
      q: "quality",
      f: "format",
      fit: "fit",
      position: "position"
    };
    Object.entries(params).forEach(([param, key]) => {
      options[key] && searchParams.append(param, options[key].toString());
    });
    const imageEndpoint = joinPaths("/C:/Program Files/Git/veon-demo-formed/", imageConfig.endpoint.route);
    return `${imageEndpoint}?${searchParams}`;
  },
  parseURL(url) {
    const params = url.searchParams;
    if (!params.has("href")) {
      return void 0;
    }
    const transform = {
      src: params.get("href"),
      width: params.has("w") ? parseInt(params.get("w")) : void 0,
      height: params.has("h") ? parseInt(params.get("h")) : void 0,
      format: params.get("f"),
      quality: params.get("q"),
      fit: params.get("fit"),
      position: params.get("position") ?? void 0
    };
    return transform;
  }
};
function getTargetDimensions(options) {
  let targetWidth = options.width;
  let targetHeight = options.height;
  if (isESMImportedImage(options.src)) {
    const aspectRatio = options.src.width / options.src.height;
    if (targetHeight && !targetWidth) {
      targetWidth = Math.round(targetHeight * aspectRatio);
    } else if (targetWidth && !targetHeight) {
      targetHeight = Math.round(targetWidth / aspectRatio);
    } else if (!targetWidth && !targetHeight) {
      targetWidth = options.src.width;
      targetHeight = options.src.height;
    }
  }
  return {
    targetWidth,
    targetHeight
  };
}

function isImageMetadata(src) {
  return src.fsPath && !("fsPath" in src);
}

const cssFitValues = ["fill", "contain", "cover", "scale-down"];
function addCSSVarsToStyle(vars, styles) {
  const cssVars = Object.entries(vars).filter(([_, value]) => value !== void 0 && value !== false).map(([key, value]) => `--${key}: ${value};`).join(" ");
  if (!styles) {
    return cssVars;
  }
  const style = typeof styles === "string" ? styles : toStyleString(styles);
  return `${cssVars} ${style}`;
}

const decoder = new TextDecoder();
const toUTF8String = (input, start = 0, end = input.length) => decoder.decode(input.slice(start, end));
const toHexString = (input, start = 0, end = input.length) => input.slice(start, end).reduce((memo, i) => memo + ("0" + i.toString(16)).slice(-2), "");
const readInt16LE = (input, offset = 0) => {
  const val = input[offset] + input[offset + 1] * 2 ** 8;
  return val | (val & 2 ** 15) * 131070;
};
const readUInt16BE = (input, offset = 0) => input[offset] * 2 ** 8 + input[offset + 1];
const readUInt16LE = (input, offset = 0) => input[offset] + input[offset + 1] * 2 ** 8;
const readUInt24LE = (input, offset = 0) => input[offset] + input[offset + 1] * 2 ** 8 + input[offset + 2] * 2 ** 16;
const readInt32LE = (input, offset = 0) => input[offset] + input[offset + 1] * 2 ** 8 + input[offset + 2] * 2 ** 16 + (input[offset + 3] << 24);
const readUInt32BE = (input, offset = 0) => input[offset] * 2 ** 24 + input[offset + 1] * 2 ** 16 + input[offset + 2] * 2 ** 8 + input[offset + 3];
const readUInt32LE = (input, offset = 0) => input[offset] + input[offset + 1] * 2 ** 8 + input[offset + 2] * 2 ** 16 + input[offset + 3] * 2 ** 24;
const methods = {
  readUInt16BE,
  readUInt16LE,
  readUInt32BE,
  readUInt32LE
};
function readUInt(input, bits, offset, isBigEndian) {
  offset = offset || 0;
  const endian = isBigEndian ? "BE" : "LE";
  const methodName = "readUInt" + bits + endian;
  return methods[methodName](input, offset);
}
function readBox(buffer, offset) {
  if (buffer.length - offset < 4) return;
  const boxSize = readUInt32BE(buffer, offset);
  if (buffer.length - offset < boxSize) return;
  return {
    name: toUTF8String(buffer, 4 + offset, 8 + offset),
    offset,
    size: boxSize
  };
}
function findBox(buffer, boxName, offset) {
  while (offset < buffer.length) {
    const box = readBox(buffer, offset);
    if (!box) break;
    if (box.name === boxName) return box;
    offset += box.size;
  }
}

const BMP = {
  validate: (input) => toUTF8String(input, 0, 2) === "BM",
  calculate: (input) => ({
    height: Math.abs(readInt32LE(input, 22)),
    width: readUInt32LE(input, 18)
  })
};

const TYPE_ICON = 1;
const SIZE_HEADER$1 = 2 + 2 + 2;
const SIZE_IMAGE_ENTRY = 1 + 1 + 1 + 1 + 2 + 2 + 4 + 4;
function getSizeFromOffset(input, offset) {
  const value = input[offset];
  return value === 0 ? 256 : value;
}
function getImageSize$1(input, imageIndex) {
  const offset = SIZE_HEADER$1 + imageIndex * SIZE_IMAGE_ENTRY;
  return {
    height: getSizeFromOffset(input, offset + 1),
    width: getSizeFromOffset(input, offset)
  };
}
const ICO = {
  validate(input) {
    const reserved = readUInt16LE(input, 0);
    const imageCount = readUInt16LE(input, 4);
    if (reserved !== 0 || imageCount === 0) return false;
    const imageType = readUInt16LE(input, 2);
    return imageType === TYPE_ICON;
  },
  calculate(input) {
    const nbImages = readUInt16LE(input, 4);
    const imageSize = getImageSize$1(input, 0);
    if (nbImages === 1) return imageSize;
    const imgs = [imageSize];
    for (let imageIndex = 1; imageIndex < nbImages; imageIndex += 1) {
      imgs.push(getImageSize$1(input, imageIndex));
    }
    return {
      height: imageSize.height,
      images: imgs,
      width: imageSize.width
    };
  }
};

const TYPE_CURSOR = 2;
const CUR = {
  validate(input) {
    const reserved = readUInt16LE(input, 0);
    const imageCount = readUInt16LE(input, 4);
    if (reserved !== 0 || imageCount === 0) return false;
    const imageType = readUInt16LE(input, 2);
    return imageType === TYPE_CURSOR;
  },
  calculate: (input) => ICO.calculate(input)
};

const DDS = {
  validate: (input) => readUInt32LE(input, 0) === 542327876,
  calculate: (input) => ({
    height: readUInt32LE(input, 12),
    width: readUInt32LE(input, 16)
  })
};

const gifRegexp = /^GIF8[79]a/;
const GIF = {
  validate: (input) => gifRegexp.test(toUTF8String(input, 0, 6)),
  calculate: (input) => ({
    height: readUInt16LE(input, 8),
    width: readUInt16LE(input, 6)
  })
};

const brandMap = {
  avif: "avif",
  avis: "avif",
  // avif-sequence
  mif1: "heif",
  msf1: "heif",
  // heif-sequence
  heic: "heic",
  heix: "heic",
  hevc: "heic",
  // heic-sequence
  hevx: "heic"
  // heic-sequence
};
function detectBrands(buffer, start, end) {
  let brandsDetected = {};
  for (let i = start; i <= end; i += 4) {
    const brand = toUTF8String(buffer, i, i + 4);
    if (brand in brandMap) {
      brandsDetected[brand] = 1;
    }
  }
  if ("avif" in brandsDetected || "avis" in brandsDetected) {
    return "avif";
  } else if ("heic" in brandsDetected || "heix" in brandsDetected || "hevc" in brandsDetected || "hevx" in brandsDetected) {
    return "heic";
  } else if ("mif1" in brandsDetected || "msf1" in brandsDetected) {
    return "heif";
  }
}
const HEIF = {
  validate(buffer) {
    const ftype = toUTF8String(buffer, 4, 8);
    const brand = toUTF8String(buffer, 8, 12);
    return "ftyp" === ftype && brand in brandMap;
  },
  calculate(buffer) {
    const metaBox = findBox(buffer, "meta", 0);
    const iprpBox = metaBox && findBox(buffer, "iprp", metaBox.offset + 12);
    const ipcoBox = iprpBox && findBox(buffer, "ipco", iprpBox.offset + 8);
    const ispeBox = ipcoBox && findBox(buffer, "ispe", ipcoBox.offset + 8);
    if (ispeBox) {
      return {
        height: readUInt32BE(buffer, ispeBox.offset + 16),
        width: readUInt32BE(buffer, ispeBox.offset + 12),
        type: detectBrands(buffer, 8, metaBox.offset)
      };
    }
    throw new TypeError("Invalid HEIF, no size found");
  }
};

const SIZE_HEADER = 4 + 4;
const FILE_LENGTH_OFFSET = 4;
const ENTRY_LENGTH_OFFSET = 4;
const ICON_TYPE_SIZE = {
  ICON: 32,
  "ICN#": 32,
  // m => 16 x 16
  "icm#": 16,
  icm4: 16,
  icm8: 16,
  // s => 16 x 16
  "ics#": 16,
  ics4: 16,
  ics8: 16,
  is32: 16,
  s8mk: 16,
  icp4: 16,
  // l => 32 x 32
  icl4: 32,
  icl8: 32,
  il32: 32,
  l8mk: 32,
  icp5: 32,
  ic11: 32,
  // h => 48 x 48
  ich4: 48,
  ich8: 48,
  ih32: 48,
  h8mk: 48,
  // . => 64 x 64
  icp6: 64,
  ic12: 32,
  // t => 128 x 128
  it32: 128,
  t8mk: 128,
  ic07: 128,
  // . => 256 x 256
  ic08: 256,
  ic13: 256,
  // . => 512 x 512
  ic09: 512,
  ic14: 512,
  // . => 1024 x 1024
  ic10: 1024
};
function readImageHeader(input, imageOffset) {
  const imageLengthOffset = imageOffset + ENTRY_LENGTH_OFFSET;
  return [
    toUTF8String(input, imageOffset, imageLengthOffset),
    readUInt32BE(input, imageLengthOffset)
  ];
}
function getImageSize(type) {
  const size = ICON_TYPE_SIZE[type];
  return { width: size, height: size, type };
}
const ICNS = {
  validate: (input) => toUTF8String(input, 0, 4) === "icns",
  calculate(input) {
    const inputLength = input.length;
    const fileLength = readUInt32BE(input, FILE_LENGTH_OFFSET);
    let imageOffset = SIZE_HEADER;
    let imageHeader = readImageHeader(input, imageOffset);
    let imageSize = getImageSize(imageHeader[0]);
    imageOffset += imageHeader[1];
    if (imageOffset === fileLength) return imageSize;
    const result = {
      height: imageSize.height,
      images: [imageSize],
      width: imageSize.width
    };
    while (imageOffset < fileLength && imageOffset < inputLength) {
      imageHeader = readImageHeader(input, imageOffset);
      imageSize = getImageSize(imageHeader[0]);
      imageOffset += imageHeader[1];
      result.images.push(imageSize);
    }
    return result;
  }
};

const J2C = {
  // TODO: this doesn't seem right. SIZ marker doesn't have to be right after the SOC
  validate: (input) => toHexString(input, 0, 4) === "ff4fff51",
  calculate: (input) => ({
    height: readUInt32BE(input, 12),
    width: readUInt32BE(input, 8)
  })
};

const JP2 = {
  validate(input) {
    if (readUInt32BE(input, 4) !== 1783636e3 || readUInt32BE(input, 0) < 1) return false;
    const ftypBox = findBox(input, "ftyp", 0);
    if (!ftypBox) return false;
    return readUInt32BE(input, ftypBox.offset + 4) === 1718909296;
  },
  calculate(input) {
    const jp2hBox = findBox(input, "jp2h", 0);
    const ihdrBox = jp2hBox && findBox(input, "ihdr", jp2hBox.offset + 8);
    if (ihdrBox) {
      return {
        height: readUInt32BE(input, ihdrBox.offset + 8),
        width: readUInt32BE(input, ihdrBox.offset + 12)
      };
    }
    throw new TypeError("Unsupported JPEG 2000 format");
  }
};

const EXIF_MARKER = "45786966";
const APP1_DATA_SIZE_BYTES = 2;
const EXIF_HEADER_BYTES = 6;
const TIFF_BYTE_ALIGN_BYTES = 2;
const BIG_ENDIAN_BYTE_ALIGN = "4d4d";
const LITTLE_ENDIAN_BYTE_ALIGN = "4949";
const IDF_ENTRY_BYTES = 12;
const NUM_DIRECTORY_ENTRIES_BYTES = 2;
function isEXIF(input) {
  return toHexString(input, 2, 6) === EXIF_MARKER;
}
function extractSize(input, index) {
  return {
    height: readUInt16BE(input, index),
    width: readUInt16BE(input, index + 2)
  };
}
function extractOrientation(exifBlock, isBigEndian) {
  const idfOffset = 8;
  const offset = EXIF_HEADER_BYTES + idfOffset;
  const idfDirectoryEntries = readUInt(exifBlock, 16, offset, isBigEndian);
  for (let directoryEntryNumber = 0; directoryEntryNumber < idfDirectoryEntries; directoryEntryNumber++) {
    const start = offset + NUM_DIRECTORY_ENTRIES_BYTES + directoryEntryNumber * IDF_ENTRY_BYTES;
    const end = start + IDF_ENTRY_BYTES;
    if (start > exifBlock.length) {
      return;
    }
    const block = exifBlock.slice(start, end);
    const tagNumber = readUInt(block, 16, 0, isBigEndian);
    if (tagNumber === 274) {
      const dataFormat = readUInt(block, 16, 2, isBigEndian);
      if (dataFormat !== 3) {
        return;
      }
      const numberOfComponents = readUInt(block, 32, 4, isBigEndian);
      if (numberOfComponents !== 1) {
        return;
      }
      return readUInt(block, 16, 8, isBigEndian);
    }
  }
}
function validateExifBlock(input, index) {
  const exifBlock = input.slice(APP1_DATA_SIZE_BYTES, index);
  const byteAlign = toHexString(
    exifBlock,
    EXIF_HEADER_BYTES,
    EXIF_HEADER_BYTES + TIFF_BYTE_ALIGN_BYTES
  );
  const isBigEndian = byteAlign === BIG_ENDIAN_BYTE_ALIGN;
  const isLittleEndian = byteAlign === LITTLE_ENDIAN_BYTE_ALIGN;
  if (isBigEndian || isLittleEndian) {
    return extractOrientation(exifBlock, isBigEndian);
  }
}
function validateInput(input, index) {
  if (index > input.length) {
    throw new TypeError("Corrupt JPG, exceeded buffer limits");
  }
}
const JPG = {
  validate: (input) => toHexString(input, 0, 2) === "ffd8",
  calculate(input) {
    input = input.slice(4);
    let orientation;
    let next;
    while (input.length) {
      const i = readUInt16BE(input, 0);
      if (input[i] !== 255) {
        input = input.slice(i);
        continue;
      }
      if (isEXIF(input)) {
        orientation = validateExifBlock(input, i);
      }
      validateInput(input, i);
      next = input[i + 1];
      if (next === 192 || next === 193 || next === 194) {
        const size = extractSize(input, i + 5);
        if (!orientation) {
          return size;
        }
        return {
          height: size.height,
          orientation,
          width: size.width
        };
      }
      input = input.slice(i + 2);
    }
    throw new TypeError("Invalid JPG, no size found");
  }
};

const KTX = {
  validate: (input) => {
    const signature = toUTF8String(input, 1, 7);
    return ["KTX 11", "KTX 20"].includes(signature);
  },
  calculate: (input) => {
    const type = input[5] === 49 ? "ktx" : "ktx2";
    const offset = type === "ktx" ? 36 : 20;
    return {
      height: readUInt32LE(input, offset + 4),
      width: readUInt32LE(input, offset),
      type
    };
  }
};

const pngSignature = "PNG\r\n\n";
const pngImageHeaderChunkName = "IHDR";
const pngFriedChunkName = "CgBI";
const PNG = {
  validate(input) {
    if (pngSignature === toUTF8String(input, 1, 8)) {
      let chunkName = toUTF8String(input, 12, 16);
      if (chunkName === pngFriedChunkName) {
        chunkName = toUTF8String(input, 28, 32);
      }
      if (chunkName !== pngImageHeaderChunkName) {
        throw new TypeError("Invalid PNG");
      }
      return true;
    }
    return false;
  },
  calculate(input) {
    if (toUTF8String(input, 12, 16) === pngFriedChunkName) {
      return {
        height: readUInt32BE(input, 36),
        width: readUInt32BE(input, 32)
      };
    }
    return {
      height: readUInt32BE(input, 20),
      width: readUInt32BE(input, 16)
    };
  }
};

const PNMTypes = {
  P1: "pbm/ascii",
  P2: "pgm/ascii",
  P3: "ppm/ascii",
  P4: "pbm",
  P5: "pgm",
  P6: "ppm",
  P7: "pam",
  PF: "pfm"
};
const handlers = {
  default: (lines) => {
    let dimensions = [];
    while (lines.length > 0) {
      const line = lines.shift();
      if (line[0] === "#") {
        continue;
      }
      dimensions = line.split(" ");
      break;
    }
    if (dimensions.length === 2) {
      return {
        height: parseInt(dimensions[1], 10),
        width: parseInt(dimensions[0], 10)
      };
    } else {
      throw new TypeError("Invalid PNM");
    }
  },
  pam: (lines) => {
    const size = {};
    while (lines.length > 0) {
      const line = lines.shift();
      if (line.length > 16 || line.charCodeAt(0) > 128) {
        continue;
      }
      const [key, value] = line.split(" ");
      if (key && value) {
        size[key.toLowerCase()] = parseInt(value, 10);
      }
      if (size.height && size.width) {
        break;
      }
    }
    if (size.height && size.width) {
      return {
        height: size.height,
        width: size.width
      };
    } else {
      throw new TypeError("Invalid PAM");
    }
  }
};
const PNM = {
  validate: (input) => toUTF8String(input, 0, 2) in PNMTypes,
  calculate(input) {
    const signature = toUTF8String(input, 0, 2);
    const type = PNMTypes[signature];
    const lines = toUTF8String(input, 3).split(/[\r\n]+/);
    const handler = handlers[type] || handlers.default;
    return handler(lines);
  }
};

const PSD = {
  validate: (input) => toUTF8String(input, 0, 4) === "8BPS",
  calculate: (input) => ({
    height: readUInt32BE(input, 14),
    width: readUInt32BE(input, 18)
  })
};

const svgReg = /<svg\s([^>"']|"[^"]*"|'[^']*')*>/;
const extractorRegExps = {
  height: /\sheight=(['"])([^%]+?)\1/,
  root: svgReg,
  viewbox: /\sviewBox=(['"])(.+?)\1/i,
  width: /\swidth=(['"])([^%]+?)\1/
};
const INCH_CM = 2.54;
const units = {
  in: 96,
  cm: 96 / INCH_CM,
  em: 16,
  ex: 8,
  m: 96 / INCH_CM * 100,
  mm: 96 / INCH_CM / 10,
  pc: 96 / 72 / 12,
  pt: 96 / 72,
  px: 1
};
const unitsReg = new RegExp(
  `^([0-9.]+(?:e\\d+)?)(${Object.keys(units).join("|")})?$`
);
function parseLength(len) {
  const m = unitsReg.exec(len);
  if (!m) {
    return void 0;
  }
  return Math.round(Number(m[1]) * (units[m[2]] || 1));
}
function parseViewbox(viewbox) {
  const bounds = viewbox.split(" ");
  return {
    height: parseLength(bounds[3]),
    width: parseLength(bounds[2])
  };
}
function parseAttributes(root) {
  const width = extractorRegExps.width.exec(root);
  const height = extractorRegExps.height.exec(root);
  const viewbox = extractorRegExps.viewbox.exec(root);
  return {
    height: height && parseLength(height[2]),
    viewbox: viewbox && parseViewbox(viewbox[2]),
    width: width && parseLength(width[2])
  };
}
function calculateByDimensions(attrs) {
  return {
    height: attrs.height,
    width: attrs.width
  };
}
function calculateByViewbox(attrs, viewbox) {
  const ratio = viewbox.width / viewbox.height;
  if (attrs.width) {
    return {
      height: Math.floor(attrs.width / ratio),
      width: attrs.width
    };
  }
  if (attrs.height) {
    return {
      height: attrs.height,
      width: Math.floor(attrs.height * ratio)
    };
  }
  return {
    height: viewbox.height,
    width: viewbox.width
  };
}
const SVG = {
  // Scan only the first kilo-byte to speed up the check on larger files
  validate: (input) => svgReg.test(toUTF8String(input, 0, 1e3)),
  calculate(input) {
    const root = extractorRegExps.root.exec(toUTF8String(input));
    if (root) {
      const attrs = parseAttributes(root[0]);
      if (attrs.width && attrs.height) {
        return calculateByDimensions(attrs);
      }
      if (attrs.viewbox) {
        return calculateByViewbox(attrs, attrs.viewbox);
      }
    }
    throw new TypeError("Invalid SVG");
  }
};

const TGA = {
  validate(input) {
    return readUInt16LE(input, 0) === 0 && readUInt16LE(input, 4) === 0;
  },
  calculate(input) {
    return {
      height: readUInt16LE(input, 14),
      width: readUInt16LE(input, 12)
    };
  }
};

function readIFD(input, isBigEndian) {
  const ifdOffset = readUInt(input, 32, 4, isBigEndian);
  return input.slice(ifdOffset + 2);
}
function readValue(input, isBigEndian) {
  const low = readUInt(input, 16, 8, isBigEndian);
  const high = readUInt(input, 16, 10, isBigEndian);
  return (high << 16) + low;
}
function nextTag(input) {
  if (input.length > 24) {
    return input.slice(12);
  }
}
function extractTags(input, isBigEndian) {
  const tags = {};
  let temp = input;
  while (temp && temp.length) {
    const code = readUInt(temp, 16, 0, isBigEndian);
    const type = readUInt(temp, 16, 2, isBigEndian);
    const length = readUInt(temp, 32, 4, isBigEndian);
    if (code === 0) {
      break;
    } else {
      if (length === 1 && (type === 3 || type === 4)) {
        tags[code] = readValue(temp, isBigEndian);
      }
      temp = nextTag(temp);
    }
  }
  return tags;
}
function determineEndianness(input) {
  const signature = toUTF8String(input, 0, 2);
  if ("II" === signature) {
    return "LE";
  } else if ("MM" === signature) {
    return "BE";
  }
}
const signatures = [
  // '492049', // currently not supported
  "49492a00",
  // Little endian
  "4d4d002a"
  // Big Endian
  // '4d4d002a', // BigTIFF > 4GB. currently not supported
];
const TIFF = {
  validate: (input) => signatures.includes(toHexString(input, 0, 4)),
  calculate(input) {
    const isBigEndian = determineEndianness(input) === "BE";
    const ifdBuffer = readIFD(input, isBigEndian);
    const tags = extractTags(ifdBuffer, isBigEndian);
    const width = tags[256];
    const height = tags[257];
    if (!width || !height) {
      throw new TypeError("Invalid Tiff. Missing tags");
    }
    return { height, width };
  }
};

function calculateExtended(input) {
  return {
    height: 1 + readUInt24LE(input, 7),
    width: 1 + readUInt24LE(input, 4)
  };
}
function calculateLossless(input) {
  return {
    height: 1 + ((input[4] & 15) << 10 | input[3] << 2 | (input[2] & 192) >> 6),
    width: 1 + ((input[2] & 63) << 8 | input[1])
  };
}
function calculateLossy(input) {
  return {
    height: readInt16LE(input, 8) & 16383,
    width: readInt16LE(input, 6) & 16383
  };
}
const WEBP = {
  validate(input) {
    const riffHeader = "RIFF" === toUTF8String(input, 0, 4);
    const webpHeader = "WEBP" === toUTF8String(input, 8, 12);
    const vp8Header = "VP8" === toUTF8String(input, 12, 15);
    return riffHeader && webpHeader && vp8Header;
  },
  calculate(input) {
    const chunkHeader = toUTF8String(input, 12, 16);
    input = input.slice(20, 30);
    if (chunkHeader === "VP8X") {
      const extendedHeader = input[0];
      const validStart = (extendedHeader & 192) === 0;
      const validEnd = (extendedHeader & 1) === 0;
      if (validStart && validEnd) {
        return calculateExtended(input);
      } else {
        throw new TypeError("Invalid WebP");
      }
    }
    if (chunkHeader === "VP8 " && input[0] !== 47) {
      return calculateLossy(input);
    }
    const signature = toHexString(input, 3, 6);
    if (chunkHeader === "VP8L" && signature !== "9d012a") {
      return calculateLossless(input);
    }
    throw new TypeError("Invalid WebP");
  }
};

const typeHandlers = /* @__PURE__ */ new Map([
  ["bmp", BMP],
  ["cur", CUR],
  ["dds", DDS],
  ["gif", GIF],
  ["heif", HEIF],
  ["icns", ICNS],
  ["ico", ICO],
  ["j2c", J2C],
  ["jp2", JP2],
  ["jpg", JPG],
  ["ktx", KTX],
  ["png", PNG],
  ["pnm", PNM],
  ["psd", PSD],
  ["svg", SVG],
  ["tga", TGA],
  ["tiff", TIFF],
  ["webp", WEBP]
]);
const types = Array.from(typeHandlers.keys());

const firstBytes = /* @__PURE__ */ new Map([
  [56, "psd"],
  [66, "bmp"],
  [68, "dds"],
  [71, "gif"],
  [73, "tiff"],
  [77, "tiff"],
  [82, "webp"],
  [105, "icns"],
  [137, "png"],
  [255, "jpg"]
]);
function detector(input) {
  const byte = input[0];
  const type = firstBytes.get(byte);
  if (type && typeHandlers.get(type).validate(input)) {
    return type;
  }
  return types.find((fileType) => typeHandlers.get(fileType).validate(input));
}

function lookup(input) {
  const type = detector(input);
  if (typeof type !== "undefined") {
    const size = typeHandlers.get(type).calculate(input);
    if (size !== void 0) {
      size.type = size.type ?? type;
      return size;
    }
  }
  throw new TypeError("unsupported file type: " + type);
}

async function imageMetadata(data, src) {
  let result;
  try {
    result = lookup(data);
  } catch {
    throw new AstroError({
      ...NoImageMetadata,
      message: NoImageMetadata.message(src)
    });
  }
  if (!result.height || !result.width || !result.type) {
    throw new AstroError({
      ...NoImageMetadata,
      message: NoImageMetadata.message(src)
    });
  }
  const { width, height, type, orientation } = result;
  const isPortrait = (orientation || 0) >= 5;
  return {
    width: isPortrait ? height : width,
    height: isPortrait ? width : height,
    format: type,
    orientation
  };
}

async function inferRemoteSize(url) {
  const response = await fetch(url);
  if (!response.body || !response.ok) {
    throw new AstroError({
      ...FailedToFetchRemoteImageDimensions,
      message: FailedToFetchRemoteImageDimensions.message(url)
    });
  }
  const reader = response.body.getReader();
  let done, value;
  let accumulatedChunks = new Uint8Array();
  while (!done) {
    const readResult = await reader.read();
    done = readResult.done;
    if (done) break;
    if (readResult.value) {
      value = readResult.value;
      let tmp = new Uint8Array(accumulatedChunks.length + value.length);
      tmp.set(accumulatedChunks, 0);
      tmp.set(value, accumulatedChunks.length);
      accumulatedChunks = tmp;
      try {
        const dimensions = await imageMetadata(accumulatedChunks, url);
        if (dimensions) {
          await reader.cancel();
          return dimensions;
        }
      } catch {
      }
    }
  }
  throw new AstroError({
    ...NoImageMetadata,
    message: NoImageMetadata.message(url)
  });
}

async function getConfiguredImageService() {
  if (!globalThis?.astroAsset?.imageService) {
    const { default: service } = await import(
      // @ts-expect-error
      './sharp_npjNoGQw.mjs'
    ).catch((e) => {
      const error = new AstroError(InvalidImageService);
      error.cause = e;
      throw error;
    });
    if (!globalThis.astroAsset) globalThis.astroAsset = {};
    globalThis.astroAsset.imageService = service;
    return service;
  }
  return globalThis.astroAsset.imageService;
}
async function getImage$1(options, imageConfig) {
  if (!options || typeof options !== "object") {
    throw new AstroError({
      ...ExpectedImageOptions,
      message: ExpectedImageOptions.message(JSON.stringify(options))
    });
  }
  if (typeof options.src === "undefined") {
    throw new AstroError({
      ...ExpectedImage,
      message: ExpectedImage.message(
        options.src,
        "undefined",
        JSON.stringify(options)
      )
    });
  }
  if (isImageMetadata(options)) {
    throw new AstroError(ExpectedNotESMImage);
  }
  const service = await getConfiguredImageService();
  const resolvedOptions = {
    ...options,
    src: await resolveSrc(options.src)
  };
  let originalWidth;
  let originalHeight;
  if (options.inferSize && isRemoteImage(resolvedOptions.src) && isRemotePath(resolvedOptions.src)) {
    const result = await inferRemoteSize(resolvedOptions.src);
    resolvedOptions.width ??= result.width;
    resolvedOptions.height ??= result.height;
    originalWidth = result.width;
    originalHeight = result.height;
    delete resolvedOptions.inferSize;
  }
  const originalFilePath = isESMImportedImage(resolvedOptions.src) ? resolvedOptions.src.fsPath : void 0;
  const clonedSrc = isESMImportedImage(resolvedOptions.src) ? (
    // @ts-expect-error - clone is a private, hidden prop
    resolvedOptions.src.clone ?? resolvedOptions.src
  ) : resolvedOptions.src;
  if (isESMImportedImage(clonedSrc)) {
    originalWidth = clonedSrc.width;
    originalHeight = clonedSrc.height;
  }
  if (originalWidth && originalHeight) {
    const aspectRatio = originalWidth / originalHeight;
    if (resolvedOptions.height && !resolvedOptions.width) {
      resolvedOptions.width = Math.round(resolvedOptions.height * aspectRatio);
    } else if (resolvedOptions.width && !resolvedOptions.height) {
      resolvedOptions.height = Math.round(resolvedOptions.width / aspectRatio);
    } else if (!resolvedOptions.width && !resolvedOptions.height) {
      resolvedOptions.width = originalWidth;
      resolvedOptions.height = originalHeight;
    }
  }
  resolvedOptions.src = clonedSrc;
  const layout = options.layout ?? imageConfig.layout ?? "none";
  if (resolvedOptions.priority) {
    resolvedOptions.loading ??= "eager";
    resolvedOptions.decoding ??= "sync";
    resolvedOptions.fetchpriority ??= "high";
    delete resolvedOptions.priority;
  } else {
    resolvedOptions.loading ??= "lazy";
    resolvedOptions.decoding ??= "async";
    resolvedOptions.fetchpriority ??= "auto";
  }
  if (layout !== "none") {
    resolvedOptions.widths ||= getWidths({
      width: resolvedOptions.width,
      layout,
      originalWidth,
      breakpoints: imageConfig.breakpoints?.length ? imageConfig.breakpoints : isLocalService(service) ? LIMITED_RESOLUTIONS : DEFAULT_RESOLUTIONS
    });
    resolvedOptions.sizes ||= getSizesAttribute({ width: resolvedOptions.width, layout });
    delete resolvedOptions.densities;
    resolvedOptions.style = addCSSVarsToStyle(
      {
        fit: cssFitValues.includes(resolvedOptions.fit ?? "") && resolvedOptions.fit,
        pos: resolvedOptions.position
      },
      resolvedOptions.style
    );
    resolvedOptions["data-astro-image"] = layout;
  }
  const validatedOptions = service.validateOptions ? await service.validateOptions(resolvedOptions, imageConfig) : resolvedOptions;
  const srcSetTransforms = service.getSrcSet ? await service.getSrcSet(validatedOptions, imageConfig) : [];
  let imageURL = await service.getURL(validatedOptions, imageConfig);
  const matchesValidatedTransform = (transform) => transform.width === validatedOptions.width && transform.height === validatedOptions.height && transform.format === validatedOptions.format;
  let srcSets = await Promise.all(
    srcSetTransforms.map(async (srcSet) => {
      return {
        transform: srcSet.transform,
        url: matchesValidatedTransform(srcSet.transform) ? imageURL : await service.getURL(srcSet.transform, imageConfig),
        descriptor: srcSet.descriptor,
        attributes: srcSet.attributes
      };
    })
  );
  if (isLocalService(service) && globalThis.astroAsset.addStaticImage && !(isRemoteImage(validatedOptions.src) && imageURL === validatedOptions.src)) {
    const propsToHash = service.propertiesToHash ?? DEFAULT_HASH_PROPS;
    imageURL = globalThis.astroAsset.addStaticImage(
      validatedOptions,
      propsToHash,
      originalFilePath
    );
    srcSets = srcSetTransforms.map((srcSet) => {
      return {
        transform: srcSet.transform,
        url: matchesValidatedTransform(srcSet.transform) ? imageURL : globalThis.astroAsset.addStaticImage(srcSet.transform, propsToHash, originalFilePath),
        descriptor: srcSet.descriptor,
        attributes: srcSet.attributes
      };
    });
  }
  return {
    rawOptions: resolvedOptions,
    options: validatedOptions,
    src: imageURL,
    srcSet: {
      values: srcSets,
      attribute: srcSets.map((srcSet) => `${srcSet.url} ${srcSet.descriptor}`).join(", ")
    },
    attributes: service.getHTMLAttributes !== void 0 ? await service.getHTMLAttributes(validatedOptions, imageConfig) : {}
  };
}

const $$Astro$7 = createAstro();
const $$Image = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$7, $$props, $$slots);
  Astro2.self = $$Image;
  const props = Astro2.props;
  if (props.alt === void 0 || props.alt === null) {
    throw new AstroError(ImageMissingAlt);
  }
  if (typeof props.width === "string") {
    props.width = parseInt(props.width);
  }
  if (typeof props.height === "string") {
    props.height = parseInt(props.height);
  }
  const layout = props.layout ?? imageConfig.layout ?? "none";
  if (layout !== "none") {
    props.layout ??= imageConfig.layout;
    props.fit ??= imageConfig.objectFit ?? "cover";
    props.position ??= imageConfig.objectPosition ?? "center";
  }
  const image = await getImage(props);
  const additionalAttributes = {};
  if (image.srcSet.values.length > 0) {
    additionalAttributes.srcset = image.srcSet.attribute;
  }
  const { class: className, ...attributes } = { ...additionalAttributes, ...image.attributes };
  return renderTemplate`${maybeRenderHead()}<img${addAttribute(image.src, "src")}${spreadAttributes(attributes)}${addAttribute(className, "class")}>`;
}, "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/node_modules/astro/components/Image.astro", void 0);

const $$Astro$6 = createAstro();
const $$Picture = createComponent(async ($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$6, $$props, $$slots);
  Astro2.self = $$Picture;
  const defaultFormats = ["webp"];
  const defaultFallbackFormat = "png";
  const specialFormatsFallback = ["gif", "svg", "jpg", "jpeg"];
  const { formats = defaultFormats, pictureAttributes = {}, fallbackFormat, ...props } = Astro2.props;
  if (props.alt === void 0 || props.alt === null) {
    throw new AstroError(ImageMissingAlt);
  }
  const scopedStyleClass = props.class?.match(/\bastro-\w{8}\b/)?.[0];
  if (scopedStyleClass) {
    if (pictureAttributes.class) {
      pictureAttributes.class = `${pictureAttributes.class} ${scopedStyleClass}`;
    } else {
      pictureAttributes.class = scopedStyleClass;
    }
  }
  const layout = props.layout ?? imageConfig.layout ?? "none";
  const useResponsive = layout !== "none";
  if (useResponsive) {
    props.layout ??= imageConfig.layout;
    props.fit ??= imageConfig.objectFit ?? "cover";
    props.position ??= imageConfig.objectPosition ?? "center";
  }
  for (const key in props) {
    if (key.startsWith("data-astro-cid")) {
      pictureAttributes[key] = props[key];
    }
  }
  const originalSrc = await resolveSrc(props.src);
  const optimizedImages = await Promise.all(
    formats.map(
      async (format) => await getImage({
        ...props,
        src: originalSrc,
        format,
        widths: props.widths,
        densities: props.densities
      })
    )
  );
  let resultFallbackFormat = fallbackFormat ?? defaultFallbackFormat;
  if (!fallbackFormat && isESMImportedImage(originalSrc) && specialFormatsFallback.includes(originalSrc.format)) {
    resultFallbackFormat = originalSrc.format;
  }
  const fallbackImage = await getImage({
    ...props,
    format: resultFallbackFormat,
    widths: props.widths,
    densities: props.densities
  });
  const imgAdditionalAttributes = {};
  const sourceAdditionalAttributes = {};
  if (props.sizes) {
    sourceAdditionalAttributes.sizes = props.sizes;
  }
  if (fallbackImage.srcSet.values.length > 0) {
    imgAdditionalAttributes.srcset = fallbackImage.srcSet.attribute;
  }
  const { class: className, ...attributes } = {
    ...imgAdditionalAttributes,
    ...fallbackImage.attributes
  };
  return renderTemplate`${maybeRenderHead()}<picture${spreadAttributes(pictureAttributes)}> ${Object.entries(optimizedImages).map(([_, image]) => {
    const srcsetAttribute = props.densities || !props.densities && !props.widths && !useResponsive ? `${image.src}${image.srcSet.values.length > 0 ? ", " + image.srcSet.attribute : ""}` : image.srcSet.attribute;
    return renderTemplate`<source${addAttribute(srcsetAttribute, "srcset")}${addAttribute(mime.lookup(image.options.format ?? image.src) ?? `image/${image.options.format}`, "type")}${spreadAttributes(sourceAdditionalAttributes)}>`;
  })}  <img${addAttribute(fallbackImage.src, "src")}${spreadAttributes(attributes)}${addAttribute(className, "class")}> </picture>`;
}, "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/node_modules/astro/components/Picture.astro", void 0);

const fontsMod = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null
}, Symbol.toStringTag, { value: 'Module' }));

const $$Astro$5 = createAstro();
const $$Font = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$5, $$props, $$slots);
  Astro2.self = $$Font;
  const { internalConsumableMap } = fontsMod;
  if (!internalConsumableMap) {
    throw new AstroError(ExperimentalFontsNotEnabled);
  }
  const { cssVariable, preload = false } = Astro2.props;
  const data = internalConsumableMap.get(cssVariable);
  if (!data) {
    throw new AstroError({
      ...FontFamilyNotFound,
      message: FontFamilyNotFound.message(cssVariable)
    });
  }
  return renderTemplate`${preload && data.preloadData.map(({ url, type }) => renderTemplate`<link rel="preload"${addAttribute(url, "href")} as="font"${addAttribute(`font/${type}`, "type")} crossorigin>`)}<style>${unescapeHTML(data.css)}</style>`;
}, "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/node_modules/astro/components/Font.astro", void 0);

const imageConfig = {"endpoint":{"route":"/_image"},"service":{"entrypoint":"astro/assets/services/sharp","config":{}},"domains":[],"remotePatterns":[],"responsiveStyles":false};
							const getImage = async (options) => await getImage$1(options, imageConfig);

const geoCyr = "/C:/Program%20Files/Git/veon-demo-formed/_astro/geologica-cyrillic-wght-normal.DbeVG3Ps.woff2";

var __freeze$1 = Object.freeze;
var __defProp$1 = Object.defineProperty;
var __template$1 = (cooked, raw) => __freeze$1(__defProp$1(cooked, "raw", { value: __freeze$1(cooked.slice()) }));
var _a$1;
const $$Astro$4 = createAstro();
const $$Base = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$4, $$props, $$slots);
  Astro2.self = $$Base;
  const { lang, title, description, canonical } = Astro2.props;
  return renderTemplate(_a$1 || (_a$1 = __template$1(["<html", '> <head><meta charset="utf-8"><script>document.documentElement.classList.add("js")<\/script><meta name="viewport" content="width=device-width, initial-scale=1"><title>', '</title><meta name="description"', ">", '<meta property="og:title"', '><meta property="og:description"', '><meta name="robots" content="noindex">', "", '</head> <body id="top" data-rec="R-108"> <a class="skip-link" href="#main">', "</a> ", ' <main id="main" data-rec="R-108">', "</main> ", " ", " </body> </html>"])), addAttribute(lang, "lang"), title, addAttribute(description, "content"), canonical && renderTemplate`<link rel="canonical"${addAttribute(canonical, "href")}>`, addAttribute(title, "content"), addAttribute(description, "content"), renderSlot($$result, $$slots["head"]), renderHead(), lang.startsWith("uk") ? "\u0414\u043E \u0437\u043C\u0456\u0441\u0442\u0443" : lang.startsWith("ru") ? "\u041A \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u044E" : "Skip to content", renderSlot($$result, $$slots["header"]), renderSlot($$result, $$slots["default"]), renderSlot($$result, $$slots["footer"]), renderScript($$result, "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/layouts/Base.astro?astro&type=script&index=0&lang.ts"));
}, "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/layouts/Base.astro", void 0);

const $$Astro$3 = createAstro();
const $$Section = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$3, $$props, $$slots);
  Astro2.self = $$Section;
  const { id, rec, class: cls, label } = Astro2.props;
  return renderTemplate`${maybeRenderHead()}<section${addAttribute(id, "id")}${addAttribute(rec, "data-rec")}${addAttribute(cls, "class")}${addAttribute(label, "aria-label")}> ${renderSlot($$result, $$slots["default"])} </section>`;
}, "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/components/Section.astro", void 0);

const $$Astro$2 = createAstro();
const $$FutureLink = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$2, $$props, $$slots);
  Astro2.self = $$FutureLink;
  const { note, class: cls } = Astro2.props;
  return renderTemplate`${maybeRenderHead()}<span${addAttribute(["future-link", cls], "class:list")} role="link" aria-disabled="true" tabindex="0"> ${renderSlot($$result, $$slots["default"])} <span class="future-link__note" aria-hidden="true">${note}</span> <span class="visually-hidden">(${note})</span> </span>`;
}, "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/components/FutureLink.astro", void 0);

function createSvgComponent({ meta, attributes, children }) {
  const Component = createComponent((_, props) => {
    const normalizedProps = normalizeProps(attributes, props);
    return renderTemplate`<svg${spreadAttributes(normalizedProps)}>${unescapeHTML(children)}</svg>`;
  });
  Object.defineProperty(Component, "toJSON", {
    value: () => meta,
    enumerable: false
  });
  return Object.assign(Component, meta);
}
const ATTRS_TO_DROP = ["xmlns", "xmlns:xlink", "version"];
const DEFAULT_ATTRS = {};
function dropAttributes(attributes) {
  for (const attr of ATTRS_TO_DROP) {
    delete attributes[attr];
  }
  return attributes;
}
function normalizeProps(attributes, props) {
  return dropAttributes({ ...DEFAULT_ATTRS, ...attributes, ...props });
}

const logo = createSvgComponent({"meta":{"src":"/C:/Program%20Files/Git/veon-demo-formed/_astro/formed-logo.BRoTYTfb.svg","width":238,"height":46,"format":"svg"},"attributes":{"width":"238px","height":"46px","viewBox":"0 0 238 46"},"children":"<g stroke=\"none\" stroke-width=\"1\" fill=\"none\" fill-rule=\"evenodd\"><g transform=\"translate(-155.00, -489.00)\"><g transform=\"translate(155.00, 489.47)\"><path d=\"M44.83,0.24 L44.83,31.78 C44.83,39.03 38.95,44.91 31.70,44.91 L0,44.91 L0,13.37 C-8.87e-16,6.12 5.87,0.24 13.12,0.24 L44.83,0.24 Z M26.09,6.24 L18.90,6.24 C17.85,6.24 17,7.10 17,8.15 L17,8.15 L17,17.24 L7.90,17.24 C6.85,17.24 6,18.10 6,19.15 L6,19.15 L6,26.34 C6,27.39 6.85,28.24 7.90,28.24 L7.90,28.24 L17,28.24 L17,37.34 C17,38.39 17.85,39.24 18.90,39.24 L18.90,39.24 L26.09,39.24 C27.14,39.24 28,38.39 28,37.34 L28,37.34 L28,28.24 L37.09,28.24 C38.14,28.24 39,27.39 39,26.34 L39,26.34 L39,19.15 C39,18.10 38.14,17.24 37.09,17.24 L37.09,17.24 L28,17.24 L28,8.15 C28,7.10 27.14,6.24 26.09,6.24 L26.09,6.24 Z\" fill=\"#EE7E3E\"></path><g transform=\"translate(51.56, 0.00)\" fill-rule=\"nonzero\"><path d=\"M0,29.59 L0,2.01 C0,1.57 0.09,1.23 0.29,1.00 C0.49,0.78 0.84,0.67 1.35,0.67 L21.55,0.67 C22.05,0.67 22.41,0.78 22.60,1.00 C22.80,1.23 22.90,1.57 22.90,2.01 L22.90,5.78 C22.90,6.23 22.80,6.56 22.60,6.78 C22.41,7.00 22.05,7.11 21.55,7.11 L7.36,7.11 L7.36,12.49 L19.58,12.49 C20.08,12.49 20.43,12.60 20.63,12.82 C20.83,13.03 20.93,13.37 20.93,13.81 L20.93,17.45 C20.93,17.90 20.83,18.23 20.63,18.45 C20.43,18.66 20.08,18.77 19.58,18.77 L7.36,18.77 L7.36,29.54 C7.36,30.13 7.27,30.50 7.09,30.66 C6.92,30.83 6.55,30.91 6.00,30.91 L1.35,30.91 C0.84,30.91 0.49,30.80 0.29,30.59 C0.09,30.37 0,30.04 0,29.59 Z\" fill=\"#EE7E3E\"></path><path d=\"M27.35,21.22 L27.35,10.38 C27.35,8.98 27.61,7.69 28.12,6.51 C28.63,5.34 29.31,4.36 30.15,3.57 C30.99,2.79 31.96,2.12 33.05,1.57 C34.14,1.01 35.27,0.61 36.42,0.37 C37.57,0.12 38.72,0 39.87,0 C41.02,0 42.17,0.12 43.33,0.37 C44.50,0.61 45.63,1.01 46.74,1.57 C47.85,2.12 48.83,2.79 49.67,3.57 C50.52,4.36 51.21,5.34 51.73,6.51 C52.25,7.69 52.51,8.98 52.51,10.38 L52.51,21.22 C52.51,22.62 52.25,23.91 51.73,25.09 C51.21,26.26 50.52,27.24 49.67,28.03 C48.83,28.81 47.85,29.48 46.74,30.04 C45.63,30.59 44.50,30.99 43.33,31.24 C42.17,31.48 41.02,31.61 39.87,31.61 C38.72,31.61 37.57,31.48 36.42,31.24 C35.27,30.99 34.14,30.59 33.05,30.04 C31.96,29.48 30.99,28.81 30.15,28.03 C29.31,27.24 28.63,26.26 28.12,25.09 C27.61,23.91 27.35,22.62 27.35,21.22 Z M34.67,20.57 C34.67,22.02 35.14,23.16 36.10,23.98 C37.05,24.80 38.31,25.21 39.87,25.21 C41.45,25.21 42.72,24.80 43.69,23.98 C44.66,23.16 45.15,22.02 45.15,20.57 L45.15,11.01 C45.15,9.56 44.66,8.42 43.69,7.60 C42.72,6.78 41.45,6.37 39.87,6.37 C38.31,6.37 37.05,6.78 36.10,7.60 C35.14,8.42 34.67,9.56 34.67,11.01 L34.67,20.57 Z\" fill=\"#EE7E3E\"></path><path d=\"M58.51,29.59 L58.51,2.06 C58.51,1.61 58.61,1.27 58.79,1.05 C58.97,0.83 59.32,0.71 59.82,0.71 L71.65,0.71 C74.08,0.71 75.99,0.95 77.36,1.42 C78.74,1.89 79.95,2.64 81.01,3.67 C81.88,4.50 82.55,5.53 83.02,6.78 C83.48,8.03 83.71,9.40 83.71,10.88 C83.71,13.10 83.04,15.05 81.70,16.71 C80.35,18.37 78.85,19.48 77.20,20.03 L83.81,29.43 C83.96,29.64 84.04,29.85 84.04,30.06 C84.05,30.18 84.03,30.30 83.97,30.42 C83.84,30.75 83.56,30.91 83.12,30.91 L77.57,30.91 C77.02,30.91 76.58,30.81 76.25,30.61 C75.92,30.41 75.58,30.05 75.23,29.54 L70.14,22.14 C69.94,21.87 69.81,21.57 69.74,21.25 C69.67,20.93 69.64,20.44 69.64,19.78 L69.64,16.13 C69.64,15.68 69.73,15.34 69.93,15.12 C70.13,14.89 70.48,14.78 70.99,14.78 L71.93,14.78 C73.11,14.78 74.15,14.42 75.05,13.70 C75.95,12.98 76.40,12.10 76.40,11.06 C76.40,9.89 75.99,8.95 75.16,8.23 C74.34,7.51 73.30,7.15 72.07,7.15 L65.83,7.15 L65.83,29.59 C65.83,30.08 65.72,30.42 65.50,30.62 C65.27,30.81 64.93,30.91 64.48,30.91 L59.82,30.91 C59.38,30.91 59.05,30.82 58.84,30.63 C58.62,30.44 58.51,30.10 58.51,29.59 Z\" fill=\"#EE7E3E\"></path><path d=\"M89.77,29.59 L89.77,1.97 C89.77,1.52 89.87,1.18 90.07,0.96 C90.27,0.74 90.62,0.62 91.12,0.62 L95.78,0.62 C96.16,0.62 96.48,0.69 96.75,0.81 C97.02,0.94 97.20,1.06 97.30,1.16 C97.40,1.27 97.53,1.46 97.68,1.73 C97.83,2.01 97.92,2.16 97.93,2.19 L104.35,13.50 L110.84,2.19 C110.86,2.16 110.92,2.04 111.03,1.83 C111.13,1.63 111.22,1.48 111.29,1.39 C111.36,1.30 111.47,1.18 111.62,1.03 C111.77,0.88 111.96,0.77 112.18,0.71 C112.41,0.65 112.66,0.62 112.95,0.62 L117.47,0.62 C117.97,0.62 118.32,0.74 118.52,0.96 C118.72,1.18 118.82,1.52 118.82,1.97 L118.82,29.59 C118.82,30.08 118.71,30.42 118.49,30.62 C118.27,30.81 117.93,30.91 117.47,30.91 L112.95,30.91 C112.49,30.91 112.15,30.81 111.93,30.62 C111.71,30.42 111.60,30.08 111.60,29.59 L111.60,13.99 L106.90,22.05 C106.49,22.69 106.03,23.01 105.54,23.01 L103.18,23.01 C102.72,23.01 102.29,22.69 101.88,22.05 L97.13,13.99 L97.13,29.59 C97.13,30.08 97.02,30.42 96.80,30.62 C96.58,30.81 96.24,30.91 95.78,30.91 L91.12,30.91 C90.66,30.91 90.32,30.81 90.10,30.62 C89.88,30.42 89.77,30.08 89.77,29.59 Z\" fill=\"#54BEBB\"></path><path d=\"M125.77,29.59 L125.77,2.01 C125.77,1.57 125.87,1.23 126.07,1.00 C126.27,0.78 126.62,0.67 127.12,0.67 L147.37,0.67 C147.87,0.67 148.23,0.78 148.43,1.00 C148.62,1.23 148.72,1.57 148.72,2.01 L148.72,5.83 C148.72,6.28 148.62,6.61 148.43,6.83 C148.23,7.04 147.87,7.15 147.37,7.15 L133.18,7.15 L133.18,12.15 L145.77,12.15 C146.27,12.15 146.62,12.27 146.82,12.49 C147.02,12.72 147.12,13.05 147.12,13.50 L147.12,17.09 C147.12,17.54 147.02,17.87 146.82,18.09 C146.62,18.31 146.27,18.41 145.77,18.41 L133.18,18.41 L133.18,24.47 L148.15,24.47 C148.65,24.47 149.01,24.58 149.22,24.81 C149.42,25.03 149.53,25.37 149.53,25.82 L149.53,29.59 C149.53,30.04 149.43,30.37 149.23,30.59 C149.03,30.80 148.67,30.91 148.15,30.91 L127.12,30.91 C126.62,30.91 126.27,30.80 126.07,30.59 C125.87,30.37 125.77,30.04 125.77,29.59 Z\" fill=\"#54BEBB\"></path><path d=\"M155.21,29.59 L155.21,2.01 C155.21,1.57 155.31,1.23 155.51,1.00 C155.71,0.78 156.06,0.67 156.57,0.67 L167.09,0.67 C168.24,0.67 169.39,0.80 170.55,1.05 C171.72,1.30 172.85,1.71 173.96,2.26 C175.07,2.81 176.05,3.48 176.89,4.27 C177.74,5.05 178.43,6.03 178.95,7.20 C179.47,8.36 179.73,9.63 179.73,11.01 L179.73,20.57 C179.73,21.96 179.47,23.24 178.95,24.40 C178.43,25.57 177.74,26.55 176.89,27.33 C176.05,28.12 175.07,28.79 173.96,29.34 C172.85,29.89 171.72,30.29 170.55,30.54 C169.39,30.79 168.24,30.91 167.09,30.91 L156.57,30.91 C156.06,30.91 155.71,30.80 155.51,30.59 C155.31,30.37 155.21,30.04 155.21,29.59 Z M162.57,24.52 L167.09,24.52 C168.67,24.52 169.93,24.11 170.90,23.30 C171.86,22.50 172.34,21.38 172.34,19.94 L172.34,11.66 C172.34,10.24 171.86,9.12 170.90,8.30 C169.93,7.47 168.67,7.06 167.09,7.06 L162.57,7.06 L162.57,24.52 Z\" fill=\"#54BEBB\"></path></g><g transform=\"translate(51.66, 37.77)\" fill=\"#EE7E3E\" fill-rule=\"nonzero\"><path d=\"M0,6.76 L0,0.46 C0,0.35 0.02,0.28 0.06,0.23 C0.11,0.17 0.19,0.15 0.30,0.15 L4.92,0.15 C5.04,0.15 5.12,0.17 5.16,0.23 C5.21,0.28 5.23,0.35 5.23,0.46 L5.23,1.32 C5.23,1.42 5.21,1.50 5.16,1.55 C5.12,1.60 5.04,1.62 4.92,1.62 L1.68,1.62 L1.68,2.85 L4.47,2.85 C4.59,2.85 4.67,2.88 4.71,2.93 C4.76,2.98 4.78,3.05 4.78,3.15 L4.78,3.98 C4.78,4.09 4.76,4.16 4.71,4.21 C4.67,4.26 4.59,4.29 4.47,4.29 L1.68,4.29 L1.68,6.75 C1.68,6.88 1.66,6.97 1.62,7.00 C1.58,7.04 1.49,7.06 1.37,7.06 L0.30,7.06 C0.19,7.06 0.11,7.04 0.06,6.99 C0.02,6.94 0,6.86 0,6.76 Z\"></path><path d=\"M6.25,4.85 L6.25,2.37 C6.25,2.05 6.31,1.75 6.42,1.48 C6.54,1.22 6.70,0.99 6.89,0.81 C7.08,0.63 7.30,0.48 7.55,0.35 C7.80,0.23 8.06,0.14 8.32,0.08 C8.58,0.02 8.85,0 9.11,0 C9.37,0 9.64,0.02 9.90,0.08 C10.17,0.14 10.43,0.23 10.68,0.35 C10.93,0.48 11.16,0.63 11.35,0.81 C11.54,0.99 11.70,1.22 11.82,1.48 C11.94,1.75 12.00,2.05 12.00,2.37 L12.00,4.85 C12.00,5.17 11.94,5.46 11.82,5.73 C11.70,6.00 11.54,6.22 11.35,6.40 C11.16,6.58 10.93,6.73 10.68,6.86 C10.43,6.99 10.17,7.08 9.90,7.14 C9.64,7.19 9.37,7.22 9.11,7.22 C8.85,7.22 8.58,7.19 8.32,7.14 C8.06,7.08 7.80,6.99 7.55,6.86 C7.30,6.73 7.08,6.58 6.89,6.40 C6.70,6.22 6.54,6.00 6.42,5.73 C6.31,5.46 6.25,5.17 6.25,4.85 Z M7.92,4.70 C7.92,5.03 8.03,5.29 8.25,5.48 C8.47,5.66 8.75,5.76 9.11,5.76 C9.47,5.76 9.76,5.66 9.98,5.48 C10.20,5.29 10.32,5.03 10.32,4.70 L10.32,2.51 C10.32,2.18 10.20,1.92 9.98,1.73 C9.76,1.55 9.47,1.45 9.11,1.45 C8.75,1.45 8.47,1.55 8.25,1.73 C8.03,1.92 7.92,2.18 7.92,2.51 L7.92,4.70 Z\"></path><path d=\"M13.37,6.76 L13.37,0.47 C13.37,0.36 13.39,0.29 13.43,0.24 C13.48,0.18 13.55,0.16 13.67,0.16 L16.37,0.16 C16.93,0.16 17.36,0.21 17.68,0.32 C17.99,0.43 18.27,0.60 18.51,0.84 C18.71,1.02 18.86,1.26 18.97,1.55 C19.08,1.83 19.13,2.14 19.13,2.48 C19.13,2.99 18.98,3.44 18.67,3.82 C18.36,4.19 18.02,4.45 17.64,4.57 L19.15,6.72 C19.19,6.77 19.20,6.82 19.20,6.87 C19.21,6.89 19.20,6.92 19.19,6.95 C19.16,7.02 19.10,7.06 18.99,7.06 L17.73,7.06 C17.60,7.06 17.50,7.04 17.42,6.99 C17.35,6.95 17.27,6.86 17.19,6.75 L16.03,5.06 C15.98,4.99 15.95,4.93 15.94,4.85 C15.92,4.78 15.91,4.67 15.91,4.52 L15.91,3.68 C15.91,3.58 15.94,3.50 15.98,3.45 C16.03,3.40 16.11,3.37 16.22,3.37 L16.44,3.37 C16.71,3.37 16.94,3.29 17.15,3.13 C17.36,2.96 17.46,2.76 17.46,2.52 C17.46,2.26 17.36,2.04 17.18,1.88 C16.99,1.71 16.75,1.63 16.47,1.63 L15.04,1.63 L15.04,6.76 C15.04,6.87 15.02,6.95 14.97,6.99 C14.92,7.04 14.84,7.06 14.73,7.06 L13.67,7.06 C13.57,7.06 13.49,7.04 13.44,7.00 C13.40,6.95 13.37,6.88 13.37,6.76 Z\"></path><path d=\"M23.42,6.76 L23.42,0.46 C23.42,0.34 23.45,0.26 23.50,0.22 C23.55,0.17 23.63,0.15 23.73,0.15 L24.80,0.15 C24.91,0.15 24.98,0.17 25.03,0.22 C25.08,0.26 25.11,0.34 25.11,0.46 L25.11,2.83 L27.50,2.83 L27.50,0.46 C27.50,0.34 27.53,0.26 27.58,0.22 C27.63,0.17 27.71,0.15 27.81,0.15 L28.87,0.15 C28.98,0.15 29.06,0.17 29.11,0.22 C29.16,0.26 29.18,0.34 29.18,0.46 L29.18,6.76 C29.18,6.87 29.16,6.95 29.11,6.99 C29.06,7.04 28.98,7.06 28.87,7.06 L27.81,7.06 C27.71,7.06 27.63,7.04 27.58,6.99 C27.53,6.95 27.50,6.87 27.50,6.76 L27.50,4.38 L25.11,4.38 L25.11,6.76 C25.11,6.88 25.08,6.95 25.03,7.00 C24.98,7.04 24.91,7.06 24.80,7.06 L23.73,7.06 C23.63,7.06 23.55,7.04 23.50,6.99 C23.45,6.95 23.42,6.87 23.42,6.76 Z\"></path><path d=\"M30.77,6.76 L30.77,0.46 C30.77,0.35 30.79,0.28 30.84,0.23 C30.89,0.17 30.97,0.15 31.08,0.15 L35.71,0.15 C35.82,0.15 35.90,0.17 35.95,0.23 C36.00,0.28 36.02,0.35 36.02,0.46 L36.02,1.33 C36.02,1.43 36.00,1.51 35.95,1.56 C35.90,1.61 35.82,1.63 35.71,1.63 L32.46,1.63 L32.46,2.77 L35.34,2.77 C35.46,2.77 35.54,2.80 35.58,2.85 C35.63,2.90 35.65,2.98 35.65,3.08 L35.65,3.90 C35.65,4.01 35.63,4.08 35.58,4.13 C35.54,4.18 35.46,4.21 35.34,4.21 L32.46,4.21 L32.46,5.59 L35.89,5.59 C36.00,5.59 36.08,5.62 36.13,5.67 C36.18,5.72 36.20,5.79 36.20,5.90 L36.20,6.76 C36.20,6.86 36.18,6.94 36.13,6.99 C36.09,7.04 36.01,7.06 35.89,7.06 L31.08,7.06 C30.97,7.06 30.89,7.04 30.84,6.99 C30.79,6.94 30.77,6.86 30.77,6.76 Z\"></path><path d=\"M36.89,6.96 C36.88,6.94 36.88,6.91 36.87,6.89 C36.87,6.85 36.89,6.81 36.91,6.77 L39.29,0.48 C39.34,0.36 39.39,0.28 39.46,0.23 C39.53,0.18 39.62,0.15 39.73,0.15 L40.76,0.15 C40.88,0.15 40.97,0.17 41.03,0.23 C41.10,0.28 41.15,0.36 41.20,0.48 L43.58,6.77 C43.60,6.81 43.61,6.85 43.61,6.89 C43.61,6.91 43.61,6.94 43.59,6.96 C43.56,7.03 43.50,7.06 43.39,7.06 L42.27,7.06 C42.15,7.06 42.06,7.04 42.00,7.00 C41.95,6.95 41.90,6.87 41.86,6.75 L41.56,5.92 L38.93,5.92 L38.63,6.75 C38.59,6.87 38.54,6.95 38.48,7.00 C38.43,7.04 38.34,7.06 38.22,7.06 L37.09,7.06 C36.99,7.06 36.92,7.03 36.89,6.96 Z M39.44,4.45 L41.05,4.45 L40.25,2.12 L39.44,4.45 Z\"></path><path d=\"M44.53,6.76 L44.53,0.46 C44.53,0.34 44.56,0.26 44.61,0.22 C44.66,0.17 44.73,0.15 44.84,0.15 L45.90,0.15 C46.01,0.15 46.09,0.17 46.14,0.22 C46.19,0.26 46.21,0.34 46.21,0.46 L46.21,5.59 L49.31,5.59 C49.42,5.59 49.50,5.62 49.55,5.67 C49.59,5.72 49.61,5.79 49.61,5.90 L49.61,6.76 C49.61,6.86 49.59,6.94 49.55,6.99 C49.50,7.04 49.42,7.06 49.31,7.06 L44.84,7.06 C44.72,7.06 44.64,7.04 44.60,6.99 C44.55,6.94 44.53,6.86 44.53,6.76 Z\"></path><path d=\"M50.25,1.33 L50.25,0.46 C50.25,0.35 50.28,0.28 50.32,0.23 C50.37,0.17 50.45,0.15 50.57,0.15 L55.55,0.15 C55.66,0.15 55.74,0.17 55.79,0.23 C55.83,0.28 55.86,0.35 55.86,0.46 L55.86,1.33 C55.86,1.43 55.83,1.51 55.79,1.56 C55.74,1.61 55.66,1.63 55.55,1.63 L53.91,1.63 L53.91,6.76 C53.91,6.87 53.88,6.95 53.83,6.99 C53.78,7.04 53.70,7.06 53.59,7.06 L52.53,7.06 C52.42,7.06 52.35,7.04 52.30,6.99 C52.24,6.95 52.22,6.87 52.22,6.76 L52.22,1.63 L50.57,1.63 C50.45,1.63 50.37,1.61 50.32,1.56 C50.28,1.51 50.25,1.43 50.25,1.33 Z\"></path><path d=\"M56.93,6.76 L56.93,0.46 C56.93,0.34 56.96,0.26 57.01,0.22 C57.06,0.17 57.14,0.15 57.24,0.15 L58.30,0.15 C58.41,0.15 58.49,0.17 58.54,0.22 C58.59,0.26 58.61,0.34 58.61,0.46 L58.61,2.83 L61.01,2.83 L61.01,0.46 C61.01,0.34 61.03,0.26 61.08,0.22 C61.14,0.17 61.21,0.15 61.32,0.15 L62.38,0.15 C62.49,0.15 62.56,0.17 62.62,0.22 C62.67,0.26 62.69,0.34 62.69,0.46 L62.69,6.76 C62.69,6.87 62.67,6.95 62.62,6.99 C62.56,7.04 62.49,7.06 62.38,7.06 L61.32,7.06 C61.21,7.06 61.14,7.04 61.08,6.99 C61.03,6.95 61.01,6.87 61.01,6.76 L61.01,4.38 L58.61,4.38 L58.61,6.76 C58.61,6.88 58.59,6.95 58.54,7.00 C58.49,7.04 58.41,7.06 58.30,7.06 L57.24,7.06 C57.14,7.06 57.06,7.04 57.01,6.99 C56.96,6.95 56.93,6.87 56.93,6.76 Z\"></path><path d=\"M75.92,6.76 L75.92,0.46 C75.92,0.35 75.94,0.28 75.98,0.23 C76.03,0.17 76.11,0.15 76.22,0.15 L80.84,0.15 C80.96,0.15 81.04,0.17 81.08,0.23 C81.13,0.28 81.15,0.35 81.15,0.46 L81.15,1.32 C81.15,1.42 81.13,1.50 81.08,1.55 C81.04,1.60 80.96,1.62 80.84,1.62 L77.60,1.62 L77.60,2.85 L80.39,2.85 C80.51,2.85 80.59,2.88 80.63,2.93 C80.68,2.98 80.70,3.05 80.70,3.15 L80.70,3.98 C80.70,4.09 80.68,4.16 80.63,4.21 C80.59,4.26 80.51,4.29 80.39,4.29 L77.60,4.29 L77.60,6.75 C77.60,6.88 77.58,6.97 77.54,7.00 C77.50,7.04 77.41,7.06 77.29,7.06 L76.22,7.06 C76.11,7.06 76.03,7.04 75.98,6.99 C75.94,6.94 75.92,6.86 75.92,6.76 Z\"></path><path d=\"M82.17,4.85 L82.17,2.37 C82.17,2.05 82.23,1.75 82.34,1.48 C82.46,1.22 82.62,0.99 82.81,0.81 C83.00,0.63 83.22,0.48 83.47,0.35 C83.72,0.23 83.98,0.14 84.24,0.08 C84.50,0.02 84.77,0 85.03,0 C85.29,0 85.56,0.02 85.82,0.08 C86.09,0.14 86.35,0.23 86.60,0.35 C86.85,0.48 87.08,0.63 87.27,0.81 C87.46,0.99 87.62,1.22 87.74,1.48 C87.86,1.75 87.92,2.05 87.92,2.37 L87.92,4.85 C87.92,5.17 87.86,5.46 87.74,5.73 C87.62,6.00 87.46,6.22 87.27,6.40 C87.08,6.58 86.85,6.73 86.60,6.86 C86.35,6.99 86.09,7.08 85.82,7.14 C85.56,7.19 85.29,7.22 85.03,7.22 C84.77,7.22 84.50,7.19 84.24,7.14 C83.98,7.08 83.72,6.99 83.47,6.86 C83.22,6.73 83.00,6.58 82.81,6.40 C82.62,6.22 82.46,6.00 82.34,5.73 C82.23,5.46 82.17,5.17 82.17,4.85 Z M83.84,4.70 C83.84,5.03 83.95,5.29 84.17,5.48 C84.39,5.66 84.67,5.76 85.03,5.76 C85.39,5.76 85.68,5.66 85.90,5.48 C86.12,5.29 86.24,5.03 86.24,4.70 L86.24,2.51 C86.24,2.18 86.12,1.92 85.90,1.73 C85.68,1.55 85.39,1.45 85.03,1.45 C84.67,1.45 84.39,1.55 84.17,1.73 C83.95,1.92 83.84,2.18 83.84,2.51 L83.84,4.70 Z\"></path><path d=\"M89.29,6.76 L89.29,0.47 C89.29,0.36 89.31,0.29 89.35,0.24 C89.40,0.18 89.47,0.16 89.59,0.16 L92.29,0.16 C92.85,0.16 93.28,0.21 93.60,0.32 C93.91,0.43 94.19,0.60 94.43,0.84 C94.63,1.02 94.78,1.26 94.89,1.55 C95.00,1.83 95.05,2.14 95.05,2.48 C95.05,2.99 94.90,3.44 94.59,3.82 C94.28,4.19 93.94,4.45 93.56,4.57 L95.07,6.72 C95.11,6.77 95.12,6.82 95.12,6.87 C95.13,6.89 95.12,6.92 95.11,6.95 C95.08,7.02 95.02,7.06 94.91,7.06 L93.65,7.06 C93.52,7.06 93.42,7.04 93.35,6.99 C93.27,6.95 93.19,6.86 93.11,6.75 L91.95,5.06 C91.90,4.99 91.87,4.93 91.86,4.85 C91.84,4.78 91.83,4.67 91.83,4.52 L91.83,3.68 C91.83,3.58 91.86,3.50 91.90,3.45 C91.95,3.40 92.03,3.37 92.14,3.37 L92.36,3.37 C92.63,3.37 92.86,3.29 93.07,3.13 C93.28,2.96 93.38,2.76 93.38,2.52 C93.38,2.26 93.28,2.04 93.10,1.88 C92.91,1.71 92.67,1.63 92.39,1.63 L90.96,1.63 L90.96,6.76 C90.96,6.87 90.94,6.95 90.89,6.99 C90.84,7.04 90.76,7.06 90.65,7.06 L89.59,7.06 C89.49,7.06 89.41,7.04 89.36,7.00 C89.32,6.95 89.29,6.88 89.29,6.76 Z\"></path><path d=\"M99.34,6.76 L99.34,0.46 C99.34,0.34 99.37,0.26 99.42,0.22 C99.47,0.17 99.55,0.15 99.65,0.15 L100.72,0.15 C100.82,0.15 100.90,0.17 100.95,0.22 C101.00,0.26 101.03,0.34 101.03,0.46 L101.03,5.59 L104.12,5.59 C104.23,5.59 104.31,5.62 104.36,5.67 C104.41,5.72 104.43,5.79 104.43,5.90 L104.43,6.76 C104.43,6.86 104.41,6.94 104.36,6.99 C104.31,7.04 104.23,7.06 104.12,7.06 L99.65,7.06 C99.54,7.06 99.46,7.04 99.41,6.99 C99.37,6.94 99.34,6.86 99.34,6.76 Z\"></path><path d=\"M105.30,6.76 L105.30,5.93 C105.30,5.83 105.33,5.75 105.37,5.70 C105.42,5.65 105.50,5.62 105.62,5.62 L106.29,5.62 L106.29,1.61 L105.64,1.61 C105.52,1.61 105.44,1.59 105.39,1.54 C105.35,1.49 105.32,1.41 105.32,1.31 L105.32,0.46 C105.32,0.35 105.35,0.28 105.39,0.23 C105.44,0.17 105.52,0.15 105.64,0.15 L108.62,0.15 C108.74,0.15 108.82,0.17 108.86,0.23 C108.91,0.28 108.94,0.35 108.94,0.46 L108.94,1.31 C108.94,1.41 108.91,1.49 108.87,1.54 C108.82,1.59 108.74,1.61 108.62,1.61 L107.98,1.61 L107.98,5.62 L108.65,5.62 C108.77,5.62 108.85,5.65 108.90,5.70 C108.94,5.75 108.97,5.83 108.97,5.93 L108.97,6.76 C108.97,6.86 108.94,6.94 108.90,6.99 C108.85,7.04 108.77,7.06 108.65,7.06 L105.62,7.06 C105.50,7.06 105.42,7.04 105.37,6.99 C105.33,6.94 105.30,6.86 105.30,6.76 Z\"></path><path d=\"M110.35,6.76 L110.35,0.46 C110.35,0.35 110.37,0.28 110.42,0.23 C110.46,0.17 110.54,0.15 110.66,0.15 L115.28,0.15 C115.39,0.15 115.47,0.17 115.52,0.23 C115.56,0.28 115.59,0.35 115.59,0.46 L115.59,1.32 C115.59,1.42 115.56,1.50 115.52,1.55 C115.47,1.60 115.39,1.62 115.28,1.62 L112.03,1.62 L112.03,2.85 L114.83,2.85 C114.94,2.85 115.02,2.88 115.07,2.93 C115.11,2.98 115.14,3.05 115.14,3.15 L115.14,3.98 C115.14,4.09 115.11,4.16 115.07,4.21 C115.02,4.26 114.94,4.29 114.83,4.29 L112.03,4.29 L112.03,6.75 C112.03,6.88 112.01,6.97 111.97,7.00 C111.93,7.04 111.85,7.06 111.72,7.06 L110.66,7.06 C110.54,7.06 110.46,7.04 110.42,6.99 C110.37,6.94 110.35,6.86 110.35,6.76 Z\"></path><path d=\"M116.81,6.76 L116.81,0.46 C116.81,0.35 116.83,0.28 116.88,0.23 C116.92,0.17 117.00,0.15 117.12,0.15 L121.75,0.15 C121.86,0.15 121.94,0.17 121.99,0.23 C122.03,0.28 122.05,0.35 122.05,0.46 L122.05,1.33 C122.05,1.43 122.03,1.51 121.99,1.56 C121.94,1.61 121.86,1.63 121.75,1.63 L118.50,1.63 L118.50,2.77 L121.38,2.77 C121.49,2.77 121.57,2.80 121.62,2.85 C121.66,2.90 121.69,2.98 121.69,3.08 L121.69,3.90 C121.69,4.01 121.66,4.08 121.62,4.13 C121.57,4.18 121.49,4.21 121.38,4.21 L118.50,4.21 L118.50,5.59 L121.92,5.59 C122.04,5.59 122.12,5.62 122.17,5.67 C122.21,5.72 122.24,5.79 122.24,5.90 L122.24,6.76 C122.24,6.86 122.22,6.94 122.17,6.99 C122.12,7.04 122.04,7.06 121.92,7.06 L117.12,7.06 C117.00,7.06 116.92,7.04 116.88,6.99 C116.83,6.94 116.81,6.86 116.81,6.76 Z\"></path><path d=\"M135.17,6.76 L135.17,0.46 C135.17,0.35 135.20,0.28 135.24,0.23 C135.29,0.17 135.37,0.15 135.48,0.15 L140.10,0.15 C140.22,0.15 140.30,0.17 140.34,0.23 C140.39,0.28 140.41,0.35 140.41,0.46 L140.41,1.32 C140.41,1.42 140.39,1.50 140.34,1.55 C140.30,1.60 140.22,1.62 140.10,1.62 L136.86,1.62 L136.86,2.85 L139.65,2.85 C139.76,2.85 139.85,2.88 139.89,2.93 C139.94,2.98 139.96,3.05 139.96,3.15 L139.96,3.98 C139.96,4.09 139.94,4.16 139.89,4.21 C139.85,4.26 139.76,4.29 139.65,4.29 L136.86,4.29 L136.86,6.75 C136.86,6.88 136.84,6.97 136.80,7.00 C136.76,7.04 136.67,7.06 136.55,7.06 L135.48,7.06 C135.37,7.06 135.29,7.04 135.24,6.99 C135.20,6.94 135.17,6.86 135.17,6.76 Z\"></path><path d=\"M141.43,4.85 L141.43,2.37 C141.43,2.05 141.48,1.75 141.60,1.48 C141.72,1.22 141.87,0.99 142.07,0.81 C142.26,0.63 142.48,0.48 142.73,0.35 C142.98,0.23 143.24,0.14 143.50,0.08 C143.76,0.02 144.03,0 144.29,0 C144.55,0 144.81,0.02 145.08,0.08 C145.34,0.14 145.60,0.23 145.86,0.35 C146.11,0.48 146.33,0.63 146.53,0.81 C146.72,0.99 146.88,1.22 147.00,1.48 C147.12,1.75 147.18,2.05 147.18,2.37 L147.18,4.85 C147.18,5.17 147.12,5.46 147.00,5.73 C146.88,6.00 146.72,6.22 146.53,6.40 C146.33,6.58 146.11,6.73 145.86,6.86 C145.60,6.99 145.34,7.08 145.08,7.14 C144.81,7.19 144.55,7.22 144.29,7.22 C144.03,7.22 143.76,7.19 143.50,7.14 C143.24,7.08 142.98,6.99 142.73,6.86 C142.48,6.73 142.26,6.58 142.07,6.40 C141.87,6.22 141.72,6.00 141.60,5.73 C141.48,5.46 141.43,5.17 141.43,4.85 Z M143.10,4.70 C143.10,5.03 143.21,5.29 143.43,5.48 C143.64,5.66 143.93,5.76 144.29,5.76 C144.65,5.76 144.94,5.66 145.16,5.48 C145.38,5.29 145.49,5.03 145.49,4.70 L145.49,2.51 C145.49,2.18 145.38,1.92 145.16,1.73 C144.94,1.55 144.65,1.45 144.29,1.45 C143.93,1.45 143.64,1.55 143.43,1.73 C143.21,1.92 143.10,2.18 143.10,2.51 L143.10,4.70 Z\"></path><path d=\"M148.55,6.76 L148.55,0.47 C148.55,0.36 148.57,0.29 148.61,0.24 C148.65,0.18 148.73,0.16 148.85,0.16 L151.55,0.16 C152.11,0.16 152.54,0.21 152.86,0.32 C153.17,0.43 153.45,0.60 153.69,0.84 C153.89,1.02 154.04,1.26 154.15,1.55 C154.26,1.83 154.31,2.14 154.31,2.48 C154.31,2.99 154.16,3.44 153.85,3.82 C153.54,4.19 153.20,4.45 152.82,4.57 L154.33,6.72 C154.37,6.77 154.38,6.82 154.38,6.87 C154.39,6.89 154.38,6.92 154.37,6.95 C154.34,7.02 154.27,7.06 154.17,7.06 L152.90,7.06 C152.78,7.06 152.68,7.04 152.60,6.99 C152.53,6.95 152.45,6.86 152.37,6.75 L151.21,5.06 C151.16,4.99 151.13,4.93 151.11,4.85 C151.10,4.78 151.09,4.67 151.09,4.52 L151.09,3.68 C151.09,3.58 151.11,3.50 151.16,3.45 C151.20,3.40 151.29,3.37 151.40,3.37 L151.62,3.37 C151.88,3.37 152.12,3.29 152.33,3.13 C152.53,2.96 152.64,2.76 152.64,2.52 C152.64,2.26 152.54,2.04 152.35,1.88 C152.17,1.71 151.93,1.63 151.65,1.63 L150.22,1.63 L150.22,6.76 C150.22,6.87 150.20,6.95 150.15,6.99 C150.09,7.04 150.02,7.06 149.91,7.06 L148.85,7.06 C148.75,7.06 148.67,7.04 148.62,7.00 C148.57,6.95 148.55,6.88 148.55,6.76 Z\"></path><path d=\"M157.93,0.25 C157.96,0.18 158.02,0.15 158.11,0.15 L159.35,0.15 C159.48,0.15 159.58,0.17 159.64,0.21 C159.71,0.25 159.78,0.33 159.85,0.47 L161.11,2.72 L162.32,0.47 C162.39,0.33 162.46,0.25 162.52,0.21 C162.59,0.17 162.69,0.15 162.82,0.15 L163.98,0.15 C164.07,0.15 164.13,0.18 164.16,0.25 C164.17,0.28 164.18,0.31 164.18,0.34 C164.18,0.38 164.17,0.41 164.15,0.45 L161.94,4.47 L161.94,6.76 C161.94,6.87 161.91,6.95 161.86,6.99 C161.81,7.04 161.73,7.06 161.63,7.06 L160.55,7.06 C160.44,7.06 160.36,7.04 160.32,7.00 C160.27,6.95 160.24,6.88 160.24,6.76 L160.24,4.47 L157.95,0.45 C157.93,0.41 157.92,0.38 157.92,0.34 C157.92,0.31 157.92,0.28 157.93,0.25 Z\"></path><path d=\"M164.82,4.84 L164.82,2.38 C164.82,2.06 164.87,1.76 164.98,1.49 C165.09,1.23 165.24,1.00 165.42,0.82 C165.60,0.64 165.81,0.49 166.04,0.36 C166.28,0.23 166.52,0.14 166.76,0.08 C167.00,0.02 167.25,0 167.49,0 C167.74,0 167.98,0.02 168.23,0.08 C168.47,0.14 168.72,0.23 168.95,0.36 C169.19,0.49 169.39,0.64 169.57,0.82 C169.75,1.00 169.90,1.23 170.01,1.49 C170.12,1.76 170.17,2.06 170.17,2.38 L170.17,4.84 C170.17,5.16 170.12,5.45 170.01,5.72 C169.90,5.99 169.75,6.21 169.57,6.39 C169.39,6.58 169.19,6.73 168.95,6.86 C168.72,6.98 168.47,7.08 168.23,7.13 C167.98,7.19 167.74,7.22 167.49,7.22 C167.25,7.22 167.00,7.19 166.76,7.13 C166.52,7.08 166.28,6.98 166.04,6.86 C165.81,6.73 165.60,6.58 165.42,6.39 C165.24,6.21 165.09,5.99 164.98,5.72 C164.87,5.45 164.82,5.16 164.82,4.84 Z M166.39,4.61 C166.39,4.94 166.49,5.21 166.69,5.43 C166.90,5.64 167.16,5.75 167.49,5.75 C167.82,5.75 168.09,5.64 168.30,5.43 C168.50,5.21 168.61,4.94 168.61,4.61 L168.61,2.61 C168.61,2.28 168.50,2.00 168.30,1.78 C168.09,1.57 167.82,1.46 167.49,1.46 C167.17,1.46 166.90,1.57 166.69,1.78 C166.49,2.00 166.39,2.27 166.39,2.61 L166.39,4.61 Z\"></path><path d=\"M171.42,4.95 L171.42,0.46 C171.42,0.34 171.44,0.26 171.50,0.22 C171.55,0.17 171.63,0.15 171.73,0.15 L172.79,0.15 C172.89,0.15 172.97,0.17 173.03,0.22 C173.08,0.26 173.10,0.34 173.10,0.46 L173.10,4.72 C173.10,5.05 173.21,5.30 173.41,5.48 C173.62,5.67 173.90,5.76 174.25,5.76 C174.61,5.76 174.89,5.67 175.10,5.48 C175.31,5.30 175.41,5.05 175.41,4.72 L175.41,0.46 C175.41,0.34 175.44,0.26 175.49,0.22 C175.54,0.17 175.62,0.15 175.72,0.15 L176.78,0.15 C176.89,0.15 176.97,0.17 177.02,0.22 C177.07,0.26 177.10,0.34 177.10,0.46 L177.10,4.95 C177.10,5.27 177.04,5.56 176.93,5.82 C176.81,6.08 176.66,6.29 176.47,6.46 C176.28,6.63 176.06,6.78 175.81,6.89 C175.56,7.01 175.30,7.10 175.04,7.15 C174.78,7.20 174.52,7.22 174.25,7.22 C173.99,7.22 173.72,7.19 173.47,7.14 C173.21,7.09 172.95,7.01 172.70,6.89 C172.45,6.78 172.23,6.63 172.05,6.46 C171.86,6.29 171.71,6.08 171.59,5.82 C171.47,5.56 171.42,5.27 171.42,4.95 Z\"></path></g><ellipse fill=\"#EE7E3E\" cx=\"121.36\" cy=\"41.62\" rx=\"2.31\" ry=\"2.29\"></ellipse><ellipse fill=\"#EE7E3E\" cx=\"179.33\" cy=\"41.62\" rx=\"2.31\" ry=\"2.29\"></ellipse><g transform=\"translate(233.02, 0.61)\" fill=\"#54BEBB\" fill-rule=\"nonzero\"><path d=\"M0,2.45 C0,2.79 0.06,3.11 0.19,3.41 C0.32,3.70 0.50,3.96 0.72,4.18 C0.95,4.40 1.21,4.57 1.51,4.70 C1.82,4.82 2.14,4.88 2.48,4.88 C2.83,4.88 3.15,4.82 3.45,4.70 C3.75,4.57 4.02,4.40 4.24,4.18 C4.47,3.96 4.65,3.70 4.78,3.41 C4.91,3.11 4.97,2.79 4.97,2.45 C4.97,2.11 4.91,1.79 4.78,1.49 C4.65,1.20 4.47,0.94 4.24,0.71 C4.02,0.49 3.75,0.31 3.45,0.19 C3.15,0.06 2.83,0 2.48,0 C2.14,0 1.82,0.06 1.51,0.19 C1.21,0.31 0.95,0.49 0.72,0.71 C0.50,0.94 0.32,1.20 0.19,1.49 C0.06,1.79 0,2.11 0,2.45 Z M0.75,2.45 C0.75,2.21 0.79,1.99 0.88,1.77 C0.96,1.56 1.08,1.37 1.24,1.21 C1.39,1.05 1.58,0.93 1.79,0.84 C2.00,0.74 2.23,0.70 2.48,0.70 C2.73,0.70 2.97,0.74 3.18,0.84 C3.39,0.93 3.57,1.05 3.73,1.21 C3.88,1.37 4.00,1.56 4.09,1.77 C4.18,1.99 4.22,2.21 4.22,2.45 C4.22,2.69 4.18,2.91 4.09,3.13 C4.00,3.34 3.88,3.53 3.73,3.69 C3.57,3.84 3.39,3.97 3.18,4.06 C2.97,4.16 2.73,4.20 2.48,4.20 C2.23,4.20 2.00,4.16 1.79,4.06 C1.58,3.97 1.39,3.84 1.24,3.69 C1.08,3.53 0.96,3.34 0.88,3.13 C0.79,2.91 0.75,2.69 0.75,2.45 Z M3.79,2.84 L3.12,2.84 C3.10,2.98 3.03,3.09 2.93,3.18 C2.82,3.26 2.69,3.30 2.52,3.30 C2.42,3.30 2.32,3.28 2.23,3.23 C2.14,3.19 2.07,3.12 2.01,3.04 C1.95,2.97 1.90,2.87 1.87,2.77 C1.84,2.66 1.83,2.55 1.83,2.43 C1.83,2.18 1.89,1.97 2.00,1.80 C2.12,1.64 2.30,1.56 2.53,1.56 C2.70,1.56 2.83,1.60 2.93,1.68 C3.02,1.77 3.08,1.87 3.12,2.00 L3.76,2.00 C3.74,1.83 3.70,1.69 3.62,1.56 C3.55,1.43 3.46,1.33 3.36,1.25 C3.25,1.16 3.13,1.10 2.99,1.05 C2.85,1.01 2.71,0.99 2.56,0.99 C2.35,0.99 2.16,1.02 1.99,1.10 C1.82,1.17 1.67,1.28 1.56,1.40 C1.44,1.53 1.35,1.68 1.29,1.86 C1.23,2.04 1.20,2.23 1.20,2.43 C1.20,2.63 1.23,2.82 1.29,2.99 C1.36,3.17 1.45,3.32 1.57,3.45 C1.69,3.58 1.84,3.68 2.01,3.76 C2.18,3.83 2.37,3.87 2.58,3.87 C2.73,3.87 2.87,3.85 3.00,3.80 C3.13,3.76 3.25,3.69 3.36,3.60 C3.47,3.52 3.56,3.41 3.64,3.28 C3.71,3.15 3.76,3.00 3.79,2.84 Z\"></path></g></g></g></g>"});

const $$Astro$1 = createAstro();
const $$Logo = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$Logo;
  const { width = 172 } = Astro2.props;
  return renderTemplate`${maybeRenderHead()}<a class="logo" href="#top" aria-label="Formed, на початок сторінки"> ${renderComponent($$result, "Image", $$Image, { "src": logo, "alt": "", "width": width, "height": Math.round(width * 46 / 238), "loading": "eager" })} </a>`;
}, "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/components/Logo.astro", void 0);

const $$Astro = createAstro();
const $$Arrow = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Arrow;
  const { class: cls } = Astro2.props;
  return renderTemplate`${maybeRenderHead()}<svg${addAttribute(["arrow", cls], "class:list")} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
}, "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/components/Arrow.astro", void 0);

const imgMonitor = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-formed/_astro/monitor-omni-iii.DqBHSoEk.jpg","width":701,"height":526,"format":"jpg"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/assets/products/monitor-omni-iii.jpg";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/assets/products/monitor-omni-iii.jpg");
							return target[name];
						}
					});

const imgMicroscope = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-formed/_astro/microscope-xs-5520.Bj26zAVh.jpg","width":596,"height":795,"format":"jpg"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/assets/products/microscope-xs-5520.jpg";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/assets/products/microscope-xs-5520.jpg");
							return target[name];
						}
					});

const imgBed = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-formed/_astro/bed-kfm-4nl-1.Bjv9IrJ9.jpg","width":1103,"height":827,"format":"jpg"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/assets/products/bed-kfm-4nl-1.jpg";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/assets/products/bed-kfm-4nl-1.jpg");
							return target[name];
						}
					});

const imgOxygen = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-formed/_astro/oxygen-y007-5w.DqgN74Jl.jpg","width":494,"height":659,"format":"jpg"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/assets/products/oxygen-y007-5w.jpg";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/assets/products/oxygen-y007-5w.jpg");
							return target[name];
						}
					});

const imgChair = new Proxy({"src":"/C:/Program%20Files/Git/veon-demo-formed/_astro/massage-chair-skyliner-iii.BIV4p3j3.jpg","width":1200,"height":800,"format":"jpg"}, {
						get(target, name, receiver) {
							if (name === 'clone') {
								return structuredClone(target);
							}
							if (name === 'fsPath') {
								return "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/assets/products/massage-chair-skyliner-iii.jpg";
							}
							if (target[name] !== undefined && globalThis.astroAsset) globalThis.astroAsset?.referencedImages.add("C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/assets/products/massage-chair-skyliner-iii.jpg");
							return target[name];
						}
					});

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(cooked.slice()) }));
var _a;
const $$Index = createComponent(($$result, $$props, $$slots) => {
  const note = "\u0420\u043E\u0437\u0434\u0456\u043B \u0443 \u0440\u043E\u0437\u0440\u043E\u0431\u0446\u0456";
  const telMain = "tel:+380501838383";
  const viber = "viber://chat?number=%2B380501838383";
  const map = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("\u041A\u0438\u0457\u0432, \u043F\u0440\u043E\u0441\u043F\u0435\u043A\u0442 \u0412\u043E\u043B\u043E\u0434\u0438\u043C\u0438\u0440\u0430 \u0406\u0432\u0430\u0441\u044E\u043A\u0430, 8, \u043A\u043E\u0440\u043F\u0443\u0441 5");
  const youtube = "https://www.youtube.com/channel/UCs0BhKXQ6yqPFZPHPd9XYOg";
  const catalog = [
    "\u041C\u0435\u0434\u0438\u0447\u043D\u0435 \u043E\u0431\u043B\u0430\u0434\u043D\u0430\u043D\u043D\u044F",
    "\u0420\u0435\u0430\u0431\u0456\u043B\u0456\u0442\u0430\u0446\u0456\u0439\u043D\u0435 \u043E\u0431\u043B\u0430\u0434\u043D\u0430\u043D\u043D\u044F",
    "\u041A\u0438\u0441\u043D\u0435\u0432\u0435 \u043E\u0431\u043B\u0430\u0434\u043D\u0430\u043D\u043D\u044F",
    "\u041B\u0430\u0431\u043E\u0440\u0430\u0442\u043E\u0440\u043D\u0435 \u043E\u0431\u043B\u0430\u0434\u043D\u0430\u043D\u043D\u044F",
    "\u041C\u0435\u0434\u0438\u0447\u043D\u0456 \u043C\u0435\u0431\u043B\u0456",
    "\u041C\u0430\u0441\u0430\u0436\u043D\u0435 \u043E\u0431\u043B\u0430\u0434\u043D\u0430\u043D\u043D\u044F",
    "\u0415\u043B\u0435\u043A\u0442\u0440\u043E\u0442\u0440\u0430\u043D\u0441\u043F\u043E\u0440\u0442",
    "\u0422\u043E\u0432\u0430\u0440\u0438 \u0434\u043B\u044F \u0434\u043E\u043C\u0443",
    "\u041A\u043E\u0441\u043C\u0435\u0442\u043E\u043B\u043E\u0433\u0456\u0447\u043D\u0435 \u043E\u0431\u043B\u0430\u0434\u043D\u0430\u043D\u043D\u044F",
    "\u0422\u043E\u0432\u0430\u0440\u0438 \u0434\u043B\u044F \u0432\u0456\u0439\u0441\u044C\u043A\u043E\u0432\u0438\u0445"
  ];
  const depts = ["\u041A\u0430\u0440\u0434\u0456\u043E\u043B\u043E\u0433\u0456\u044F", "\u0425\u0456\u0440\u0443\u0440\u0433\u0456\u044F", "\u0420\u0435\u043D\u0442\u0433\u0435\u043D\u043E\u043B\u043E\u0433\u0456\u044F", "\u0423\u0417\u0414", "\u0421\u0442\u0435\u0440\u0438\u043B\u0456\u0437\u0430\u0446\u0456\u044F", "\u0415\u043D\u0434\u043E\u0441\u043A\u043E\u043F\u0456\u044F", "\u041B\u0430\u0431\u043E\u0440\u0430\u0442\u043E\u0440\u0456\u044F", "\u0424\u0456\u0437\u0456\u043E\u0442\u0435\u0440\u0430\u043F\u0456\u044F"];
  const steps = [
    ["\u041F\u0456\u0434\u0431\u0456\u0440", "\u041A\u043E\u043D\u0441\u0443\u043B\u044C\u0442\u0443\u0454\u043C\u043E \u0449\u043E\u0434\u043E \u0432\u0438\u0431\u043E\u0440\u0443 \u043F\u0456\u0434 \u0432\u0430\u0448\u0435 \u0437\u0430\u0432\u0434\u0430\u043D\u043D\u044F."],
    ["\u041F\u043E\u0440\u0456\u0432\u043D\u044F\u043D\u043D\u044F \u043C\u043E\u0434\u0435\u043B\u0435\u0439", "\u041F\u043E\u043A\u0430\u0437\u0443\u0454\u043C\u043E \u0432\u0456\u0434\u043C\u0456\u043D\u043D\u043E\u0441\u0442\u0456 \u043C\u0456\u0436 \u0432\u0430\u0440\u0456\u0430\u043D\u0442\u0430\u043C\u0438."],
    ["\u041F\u0435\u0440\u0435\u043B\u0456\u043A \u043E\u0441\u043D\u0430\u0449\u0435\u043D\u043D\u044F", "\u0421\u043A\u043B\u0430\u0434\u0430\u0454\u043C\u043E \u043F\u0435\u0440\u0435\u043B\u0456\u043A \u043E\u0431\u043B\u0430\u0434\u043D\u0430\u043D\u043D\u044F \u0434\u043B\u044F \u043A\u0430\u0431\u0456\u043D\u0435\u0442\u0443 \u0430\u0431\u043E \u0432\u0456\u0434\u0434\u0456\u043B\u0435\u043D\u043D\u044F."]
  ];
  const brands = ["MAICO", "MADSEN", "Villa Sistemi Medicali", "Opera"];
  const ld = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Store",
    name: "Formed",
    address: { "@type": "PostalAddress", streetAddress: "\u043F\u0440-\u0442 \u0412\u043E\u043B\u043E\u0434\u0438\u043C\u0438\u0440\u0430 \u0406\u0432\u0430\u0441\u044E\u043A\u0430, 8, \u043A\u043E\u0440\u043F\u0443\u0441 5", addressLocality: "\u041A\u0438\u0457\u0432", addressCountry: "UA" },
    telephone: "+380501838383",
    email: "alina@formed.ua"
  });
  const fmt = ["avif", "webp"];
  return renderTemplate`${renderComponent($$result, "Base", $$Base, { "lang": "uk", "title": "\u041C\u0435\u0434\u0438\u0447\u043D\u0435 \u0442\u0430 \u0440\u0435\u0430\u0431\u0456\u043B\u0456\u0442\u0430\u0446\u0456\u0439\u043D\u0435 \u043E\u0431\u043B\u0430\u0434\u043D\u0430\u043D\u043D\u044F: \u043F\u0456\u0434\u0431\u0456\u0440 \u0456 \u0434\u043E\u0441\u0442\u0430\u0432\u043A\u0430 \u043F\u043E \u0423\u043A\u0440\u0430\u0457\u043D\u0456 | Formed", "description": "\u0406\u043D\u0442\u0435\u0440\u043D\u0435\u0442-\u043C\u0430\u0433\u0430\u0437\u0438\u043D Formed: \u043C\u0435\u0434\u0438\u0447\u043D\u0435, \u0440\u0435\u0430\u0431\u0456\u043B\u0456\u0442\u0430\u0446\u0456\u0439\u043D\u0435, \u043B\u0430\u0431\u043E\u0440\u0430\u0442\u043E\u0440\u043D\u0435 \u043E\u0431\u043B\u0430\u0434\u043D\u0430\u043D\u043D\u044F \u0442\u0430 \u043C\u0435\u0434\u0438\u0447\u043D\u0456 \u043C\u0435\u0431\u043B\u0456. \u041A\u043E\u043D\u0441\u0443\u043B\u044C\u0442\u0430\u0446\u0456\u044F \u0437 \u043F\u0456\u0434\u0431\u043E\u0440\u0443, \u043E\u0441\u043D\u0430\u0449\u0435\u043D\u043D\u044F \u043A\u043B\u0456\u043D\u0456\u043A, \u043A\u0440\u0435\u0434\u0438\u0442 Sense Bank, \u0434\u043E\u0441\u0442\u0430\u0432\u043A\u0430 \u043F\u043E \u0423\u043A\u0440\u0430\u0457\u043D\u0456, \u0448\u043E\u0443\u0440\u0443\u043C \u0443 \u041A\u0438\u0454\u0432\u0456." }, { "default": ($$result2) => renderTemplate`   ${renderComponent($$result2, "Section", $$Section, { "id": "hero", "class": "hero", "label": "Formed, \u043F\u0456\u0434\u0431\u0456\u0440 \u043E\u0431\u043B\u0430\u0434\u043D\u0430\u043D\u043D\u044F", "rec": "R-105,R-201" }, { "default": ($$result3) => renderTemplate` ${maybeRenderHead()}<div class="container hero__grid"> <div class="hero__copy"> <h1>Медичне та реабілітаційне обладнання — з підбором під ваше завдання</h1> <p class="lead">Консультуємо з вибору, комплектуємо кабінети й відділення, доставляємо по Україні. Шоурум у Києві.</p> <div class="hero__cta" data-concept="hero-call" data-rec="R-107"> <a class="btn btn--accent btn--nowrap"${addAttribute(telMain, "href")}>Підібрати обладнання з менеджером</a> <a class="btn btn--line"${addAttribute(viber, "href")}>Написати у Viber</a> </div> </div> <div class="sheet" data-concept="catalog-index"> <div class="sheet__cap"><span>Розділи каталогу</span><span class="nums">01–10</span></div> <ol class="index"> ${catalog.map((c, i) => renderTemplate`<li class="index__row" data-reveal${addAttribute(`--reveal-delay:${i * 40}ms`, "style")}> ${renderComponent($$result3, "FutureLink", $$FutureLink, { "note": note, "class": "index__link" }, { "default": ($$result4) => renderTemplate` <span class="index__n"><span class="plus" aria-hidden="true">+</span>${String(i + 1).padStart(2, "0")}</span> <span class="index__t">${c}</span> ${renderComponent($$result4, "Arrow", $$Arrow, {})} ` })} </li>`)} </ol> </div> </div> ` })} ${renderComponent($$result2, "Section", $$Section, { "id": "paths", "class": "paths", "label": "\u0414\u043B\u044F \u043A\u043E\u0433\u043E \u043C\u0438 \u043F\u0440\u0430\u0446\u044E\u0454\u043C\u043E", "rec": "R-106" }, { "default": ($$result3) => renderTemplate` <div class="container"> <div class="paths__head"> <h2 class="h2">Для кого ми працюємо</h2> <p class="paths__intro">Чотири напрями асортименту. Обладнання на фото є в каталозі Formed.</p> </div> <div class="paths__grid" data-concept="paths-by-task"> <article class="path path--a"> <div class="path__text"> <span class="path__n" aria-hidden="true">A</span> <h3>${renderComponent($$result3, "FutureLink", $$FutureLink, { "note": note, "class": "path__link" }, { "default": ($$result4) => renderTemplate`Клініки та медцентри` })}</h3> <p class="path__d">Діагностичне, хірургічне, лабораторне й кисневе обладнання, медичні меблі для кабінетів і відділень.</p> <ul class="path__parts"><li>Медичне</li><li>Лабораторне</li><li>Кисневе</li><li>Медичні меблі</li></ul> </div> <div class="path__media" data-rec="R-109"> <figure class="shot shot--wide"> ${renderComponent($$result3, "Picture", $$Picture, { "src": imgMonitor, "formats": [...fmt], "widths": [360, 701], "sizes": "(min-width: 1024px) 420px, 60vw", "alt": "\u041C\u043E\u043D\u0456\u0442\u043E\u0440 \u043F\u0430\u0446\u0456\u0454\u043D\u0442\u0430 OMNI III", "loading": "lazy", "decoding": "async" })} <figcaption>Монітор пацієнта OMNI III</figcaption> </figure> <figure class="shot shot--tall"> ${renderComponent($$result3, "Picture", $$Picture, { "src": imgMicroscope, "formats": [...fmt], "widths": [300, 596], "sizes": "(min-width: 1024px) 260px, 40vw", "alt": "\u0411\u0456\u043E\u043B\u043E\u0433\u0456\u0447\u043D\u0438\u0439 \u043C\u0456\u043A\u0440\u043E\u0441\u043A\u043E\u043F XS-5520 LED MICROmed", "loading": "lazy", "decoding": "async" })} <figcaption>Мікроскоп XS-5520 LED</figcaption> </figure> </div> ${renderComponent($$result3, "Arrow", $$Arrow, { "class": "path__arrow" })} </article> <article class="path path--b"> <div class="path__text"> <span class="path__n" aria-hidden="true">B</span> <h3>${renderComponent($$result3, "FutureLink", $$FutureLink, { "note": note, "class": "path__link" }, { "default": ($$result4) => renderTemplate`Реабілітація та догляд вдома` })}</h3> <p class="path__d">Обладнання для відновлення та догляду: від реабілітаційного до електротранспорту й товарів для дому.</p> <ul class="path__parts"><li>Реабілітаційне</li><li>Електротранспорт</li><li>Товари для дому</li><li>Кисневе</li></ul> </div> <div class="path__media" data-rec="R-109"> <figure class="shot shot--wide"> ${renderComponent($$result3, "Picture", $$Picture, { "src": imgBed, "formats": [...fmt], "widths": [400, 800, 1103], "sizes": "(min-width: 1024px) 300px, 62vw", "alt": "\u041C\u0435\u0434\u0438\u0447\u043D\u0435 4-\u0441\u0435\u043A\u0446\u0456\u0439\u043D\u0435 \u043B\u0456\u0436\u043A\u043E \u041A\u0424\u041C-4nl-1 lite", "loading": "lazy", "decoding": "async" })} <figcaption>Ліжко КФМ-4nl-1 lite</figcaption> </figure> <figure class="shot shot--tall"> ${renderComponent($$result3, "Picture", $$Picture, { "src": imgOxygen, "formats": [...fmt], "widths": [240, 494], "sizes": "(min-width: 1024px) 150px, 38vw", "alt": "\u041C\u0435\u0434\u0438\u0447\u043D\u0438\u0439 \u043A\u0438\u0441\u043D\u0435\u0432\u0438\u0439 \u043A\u043E\u043D\u0446\u0435\u043D\u0442\u0440\u0430\u0442\u043E\u0440 Y007-5W \u0437 \u043F\u0443\u043B\u044C\u0442\u043E\u043C", "loading": "lazy", "decoding": "async" })} <figcaption>Концентратор Y007-5W</figcaption> </figure> </div> ${renderComponent($$result3, "Arrow", $$Arrow, { "class": "path__arrow" })} </article> <article class="path path--c"> <div class="path__photo" data-rec="R-109"> ${renderComponent($$result3, "Picture", $$Picture, { "src": imgChair, "formats": [...fmt], "widths": [480, 800, 1200], "sizes": "(min-width: 1024px) 240px, 100vw", "alt": "\u041C\u0430\u0441\u0430\u0436\u043D\u0435 \u043A\u0440\u0456\u0441\u043B\u043E Skyliner III \u0443 \u0441\u0432\u0456\u0442\u043B\u0456\u0439 \u043A\u0456\u043C\u043D\u0430\u0442\u0456", "loading": "lazy", "decoding": "async" })} </div> <div class="path__text"> <span class="path__n" aria-hidden="true">C</span> <h3>${renderComponent($$result3, "FutureLink", $$FutureLink, { "note": note, "class": "path__link" }, { "default": ($$result4) => renderTemplate`Масаж і косметологія` })}</h3> <p class="path__d">Масажне та косметологічне обладнання для кабінетів і салонів.</p> <ul class="path__parts"><li>Масажне</li><li>Косметологічне</li></ul> </div> ${renderComponent($$result3, "Arrow", $$Arrow, { "class": "path__arrow" })} </article> <article class="path path--d"> <span class="path__n" aria-hidden="true">D</span> <h3>${renderComponent($$result3, "FutureLink", $$FutureLink, { "note": note, "class": "path__link" }, { "default": ($$result4) => renderTemplate`Для військових` })}</h3> <ul class="path__parts"><li>Бронежилети</li><li>Каски</li><li>Тактичний одяг</li></ul> ${renderComponent($$result3, "Arrow", $$Arrow, { "class": "path__arrow" })} </article> </div> </div> ` })} ${renderComponent($$result2, "Section", $$Section, { "id": "outfitting", "class": "outfitting", "label": "\u041A\u043E\u043C\u043F\u043B\u0435\u043A\u0441\u043D\u0435 \u043E\u0441\u043D\u0430\u0449\u0435\u043D\u043D\u044F \u0437\u0430\u043A\u043B\u0430\u0434\u0443", "rec": "R-102" }, { "default": ($$result3) => renderTemplate` <div class="container outf__grid"> <div class="outf__head"> <h2 class="h2">Комплексне оснащення закладу</h2> <p class="lead">Складаємо перелік обладнання під кабінет або відділення, з гарантією виробника та сервісним супроводом.</p> <a class="btn btn--accent btn--nowrap"${addAttribute(telMain, "href")} data-concept="outfitting-call">Подзвонити у відділ продажів</a> </div> <div class="outf__sheet" data-concept="outfitting-sheet"> <ul class="depts" data-marks> ${depts.map((d, i) => renderTemplate`<li${addAttribute(`--i:${i}`, "style")}><span class="mark" aria-hidden="true">+</span>${d}</li>`)} </ul> <ol class="steps"> ${steps.map(([t, d], i) => renderTemplate`<li><span class="steps__n">${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`)} </ol> <p class="outf__foot">Гарантія виробника · сервісний супровід</p> </div> </div> ` })} ${renderComponent($$result2, "Section", $$Section, { "id": "brands", "class": "brands", "label": "\u0411\u0440\u0435\u043D\u0434\u0438 \u0432 \u0430\u0441\u043E\u0440\u0442\u0438\u043C\u0435\u043D\u0442\u0456" }, { "default": ($$result3) => renderTemplate` <div class="container brands__in"> <h2 class="h2">Бренди в асортименті</h2> <ul class="brands__list"> ${brands.map((b) => renderTemplate`<li>${b}</li>`)} </ul> </div> ` })} ${renderComponent($$result2, "Section", $$Section, { "id": "terms", "class": "terms", "label": "\u042F\u043A \u043A\u0443\u043F\u0438\u0442\u0438" }, { "default": ($$result3) => renderTemplate` <div class="container"> <h2 class="h2">Як купити</h2> <div class="terms__grid" data-concept="buying-terms"> <div><h3>Оплата</h3><p>Visa, Mastercard, Apple Pay, Google Pay, Privat24.</p></div> <div><h3>Кредит</h3><p>Онлайн-кредит Sense Bank <span class="nums">від 1 000 до 150 000 грн</span>.</p></div> <div><h3>Доставка</h3><p>Нова Пошта: кур'єр, відділення, поштомат. Самовивіз із шоуруму в Києві.</p></div> <div><h3>Гарантія й повернення</h3><p>Гарантія виробника. Повернення протягом <span class="nums">14 днів</span>.</p></div> </div> </div> ` })} ${renderComponent($$result2, "Section", $$Section, { "id": "contacts", "class": "contacts", "label": "\u0428\u043E\u0443\u0440\u0443\u043C \u0443 \u041A\u0438\u0454\u0432\u0456", "rec": "R-107" }, { "default": ($$result3) => renderTemplate` <div class="container contacts__grid"> <div> <h2 class="h2">Шоурум у Києві</h2> <address class="addr">пр-т Володимира Івасюка, 8, <span class="nums">корпус 5</span></address> <a class="textlink"${addAttribute(map, "href")} target="_blank" rel="noopener noreferrer">Прокласти маршрут на карті<span class="visually-hidden"> (відкриється у новій вкладці)</span></a> <dl class="facts"> <div><dt>Шоурум і офіс</dt><dd>Київ, пр-т Володимира Івасюка, 8, корпус 5</dd></div> <div><dt>Самовивіз</dt><dd>Із шоуруму в Києві</dd></div> <div><dt>Доставка</dt><dd>Нова Пошта по всій Україні: кур'єр, відділення, поштомат</dd></div> <div><dt>Менеджери</dt><dd>У Києві, Одесі та Харкові</dd></div> </dl> </div> <div class="phones" data-concept="phones-by-city"> <dl> <div><dt>Київ, відділ продажів</dt><dd><a href="tel:+380501838383">050 183 83 83</a></dd></div> <div><dt>Одеса, менеджер</dt><dd><a href="tel:+380504228383">050 422 83 83</a></dd></div> <div><dt>Харків, менеджер</dt><dd><a href="tel:+380675218383">067 521 83 83</a></dd></div> </dl> <details class="more"> <summary>Ще номери</summary> <dl> <div><dt>Київ</dt><dd><a href="tel:+380675762323">067 576 23 23</a><span class="visually-hidden">, </span><a href="tel:+380442090521">044 209 05 21</a></dd></div> <div><dt>Одеса</dt><dd><a href="tel:+380676255885">067 625 58 85</a><span class="visually-hidden">, </span><a href="tel:+380983228383">098 322 83 83</a></dd></div> <div><dt>Харків</dt><dd><a href="tel:+380503775885">050 377 58 85</a><span class="visually-hidden">, </span><a href="tel:+380577270808">057 727 08 08</a></dd></div> </dl> </details> <ul class="chan" aria-label="Інші канали зв'язку"> <li><span class="chan__k">Месенджер</span><a${addAttribute(viber, "href")}>Viber</a></li> <li><span class="chan__k">Пошта</span><a href="mailto:alina@formed.ua">alina@formed.ua</a></li> <li><span class="chan__k">Відео</span><a${addAttribute(youtube, "href")} target="_blank" rel="noopener noreferrer">YouTube<span class="visually-hidden"> (відкриється у новій вкладці)</span></a></li> </ul> </div> </div> ` })}  <div class="callbar" data-callbar data-concept="mobile-callbar" data-rec="R-101,R-107"> <a class="btn btn--accent"${addAttribute(telMain, "href")}>Подзвонити</a> <a class="btn btn--line"${addAttribute(viber, "href")}>Viber</a> </div> `, "footer": ($$result2) => renderTemplate`<footer class="footer"> <div class="container footer__in"> ${renderComponent($$result2, "Logo", $$Logo, { "width": 150 })} <p>ФОП Гришко Антон Олександрович</p> <p class="footer__muted">Оплата: Visa, Mastercard, Apple Pay, Google Pay, Privat24</p> <nav class="footer__legal" aria-label="Правова інформація"> ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": note }, { "default": ($$result3) => renderTemplate`Публічна оферта` })} ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": note }, { "default": ($$result3) => renderTemplate`Політика конфіденційності` })} ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": note }, { "default": ($$result3) => renderTemplate`Гарантія та повернення` })} </nav> </div> </footer>`, "head": ($$result2) => renderTemplate`${renderComponent($$result2, "Fragment", Fragment, { "slot": "head" }, { "default": ($$result3) => renderTemplate(_a || (_a = __template([' <link rel="preload"', ' as="font" type="font/woff2" crossorigin> <meta name="theme-color" content="#F5F3EE"> <script type="application/ld+json">', "<\/script> "])), addAttribute(geoCyr, "href"), unescapeHTML(ld)) })}`, "header": ($$result2) => renderTemplate`<header class="site-header"> <div class="docbar"><div class="container docbar__in"> <span>Шоурум · Київ, пр-т Володимира Івасюка, 8</span><span>Доставка по Україні</span> </div></div> <div class="container head"> ${renderComponent($$result2, "Logo", $$Logo, {})} <nav class="head__nav" aria-label="Основна навігація"> <a href="#outfitting">Оснащення</a> <a href="#paths">Для кого</a> <a href="#terms">Оплата й доставка</a> <a href="#contacts">Шоурум</a> ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": note, "class": "head__soon" }, { "default": ($$result3) => renderTemplate`Каталог` })} ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": note, "class": "head__soon" }, { "default": ($$result3) => renderTemplate`РУС` })} </nav> <div class="head__actions" data-rec="R-107"> <a class="head__tel"${addAttribute(telMain, "href")}> <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"></path></svg> <span class="tel-full">050 183 83 83</span><span class="tel-short">Подзвонити</span> </a> <a class="btn btn--line head__viber"${addAttribute(viber, "href")}>Viber</a> <details class="menu"> <summary aria-label="Меню"><span class="menu__ico" aria-hidden="true"></span><span class="menu__t">Меню</span></summary> <div class="menu__panel"> <a href="#outfitting">Оснащення</a> <a href="#paths">Для кого</a> <a href="#terms">Оплата й доставка</a> <a href="#contacts">Шоурум</a> ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": note }, { "default": ($$result3) => renderTemplate`Каталог` })} ${renderComponent($$result2, "FutureLink", $$FutureLink, { "note": note }, { "default": ($$result3) => renderTemplate`Російська версія` })} </div> </details> </div> </div> </header>` })} `;
}, "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/pages/index.astro", void 0);

const $$file = "C:/Users/julia_iukjtrf/Desktop/veon-projects/Formed/site/src/pages/index.astro";
const $$url = "/C:/Program Files/Git/veon-demo-formed";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Index,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page as a, baseService as b, parseQuality as p };
