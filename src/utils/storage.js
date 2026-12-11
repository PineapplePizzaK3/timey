// Browser persistence (localStorage) for the web app

const PREFIX = 'timey:';
const FILES = ['app-state', 'user-data', 'boards', 'sessions', 'shop', 'labels', 'game'];

class PortableStorage {
  constructor() {
    this.cache = {};
  }

  async initializeStorage() {
    for (const file of FILES) {
      try {
        const raw = localStorage.getItem(PREFIX + file);
        if (raw) {
          this.cache[file] = JSON.parse(raw);
        } else {
          this.cache[file] = {};
        }
      } catch {
        this.cache[file] = {};
      }
    }
  }

  async loadFile(filename) {
    try {
      const raw = localStorage.getItem(PREFIX + filename);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  async saveFile(filename, data) {
    try {
      const jsonData = JSON.stringify(data, null, 2);
      localStorage.setItem(PREFIX + filename, jsonData);
      return true;
    } catch {
      return false;
    }
  }

  async get(file, key, defaultValue = null) {
    if (this.cache[file] && this.cache[file][key] !== undefined) {
      return this.cache[file][key];
    }

    if (!this.cache[file]) {
      const data = await this.loadFile(file);
      if (data && typeof data === 'object') {
        this.cache[file] = data;
      }
    }

    return this.cache[file] ? this.cache[file][key] ?? defaultValue : defaultValue;
  }

  async set(file, key, value) {
    if (!this.cache[file]) this.cache[file] = {};
    this.cache[file][key] = value;

    this.saveFile(file, this.cache[file]).catch(() => {});

    return true;
  }

  async getFile(file) {
    if (this.cache[file]) {
      return { ...this.cache[file] };
    }

    const data = await this.loadFile(file);
    if (data) {
      this.cache[file] = data;
      return { ...data };
    }

    return {};
  }

  async setFile(file, data) {
    this.cache[file] = { ...data };
    await this.saveFile(file, this.cache[file]);
    return true;
  }

  async remove(file, key) {
    if (this.cache[file]) {
      delete this.cache[file][key];
    }

    await this.saveFile(file, this.cache[file] || {});
    return true;
  }

  async clearFile(file) {
    this.cache[file] = {};
    await this.saveFile(file, {});
    return true;
  }
}

const storage = new PortableStorage();

export async function initPortableStorage() {
  await storage.initializeStorage();
}

export const appState = {
  get: (key, defaultValue) => storage.get('app-state', key, defaultValue),
  set: (key, value) => storage.set('app-state', key, value),
  getAll: () => storage.getFile('app-state'),
  setAll: (data) => storage.setFile('app-state', data),
  remove: (key) => storage.remove('app-state', key),
  clear: () => storage.clearFile('app-state')
};

export const userData = {
  get: (key, defaultValue) => storage.get('user-data', key, defaultValue),
  set: (key, value) => storage.set('user-data', key, value),
  getAll: () => storage.getFile('user-data'),
  setAll: (data) => storage.setFile('user-data', data),
  remove: (key) => storage.remove('user-data', key),
  clear: () => storage.clearFile('user-data')
};

export const boards = {
  get: (key, defaultValue) => storage.get('boards', key, defaultValue),
  set: (key, value) => storage.set('boards', key, value),
  getAll: () => storage.getFile('boards'),
  setAll: (data) => storage.setFile('boards', data),
  remove: (key) => storage.remove('boards', key),
  clear: () => storage.clearFile('boards')
};

export const sessions = {
  get: (key, defaultValue) => storage.get('sessions', key, defaultValue),
  set: (key, value) => storage.set('sessions', key, value),
  getAll: () => storage.getFile('sessions'),
  setAll: (data) => storage.setFile('sessions', data),
  remove: (key) => storage.remove('sessions', key),
  clear: () => storage.clearFile('sessions')
};

export const shop = {
  get: (key, defaultValue) => storage.get('shop', key, defaultValue),
  set: (key, value) => storage.set('shop', key, value),
  getAll: () => storage.getFile('shop'),
  setAll: (data) => storage.setFile('shop', data),
  remove: (key) => storage.remove('shop', key),
  clear: () => storage.clearFile('shop')
};

export const labels = {
  get: (key, defaultValue) => storage.get('labels', key, defaultValue),
  set: (key, value) => storage.set('labels', key, value),
  getAll: () => storage.getFile('labels'),
  setAll: (data) => storage.setFile('labels', data),
  remove: (key) => storage.remove('labels', key),
  clear: () => storage.clearFile('labels')
};

export const game = {
  get: (key, defaultValue) => storage.get('game', key, defaultValue),
  set: (key, value) => storage.set('game', key, value),
  getAll: () => storage.getFile('game'),
  setAll: (data) => storage.setFile('game', data),
  remove: (key) => storage.remove('game', key),
  clear: () => storage.clearFile('game')
};
