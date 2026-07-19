export const randomUUID = () => '';
export const execFile = () => {};
export const Readable = class {
  static fromWeb() { return {}; }
};
export const pipeline = () => {};

// path
export const resolve = () => '';
export const basename = () => '';
export const sep = '/';
export const isAbsolute = () => false;
export const join = () => '';
export const dirname = () => '';
export const parse = () => ({ root: '' });
export const relative = () => '';
export const delimiter = ':';

// fs & fs/promises
export const rm = async () => {};
export const mkdir = async () => {};
export const readdir = async () => [];
export const rename = async () => {};
export const realpath = async () => '';
export const open = async () => ({});
export const lstat = async () => ({ isSymbolicLink: () => false });
export const readlink = async () => '';
export const glob = async () => [];
export const stat = async () => ({ mtimeMs: 0 });
export const readFile = async () => '';
export const unlink = async () => {};
export const access = async () => {};
export const constants = { X_OK: 1 };
export const createWriteStream = () => ({});
export const createReadStream = () => ({});

// child_process
export const spawn = () => ({});

// readline
export const createInterface = () => ({});

export default {};
