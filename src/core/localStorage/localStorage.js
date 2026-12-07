export const setItem = (key,value)=>{
    const stringValue =JSON.stringify(value)
    localStorage.setItem(key,stringValue)
}

export const setTypeItem = (key, value) => {
  localStorage.setItem(key, value);
};

export const getItem = (key) => {
    try {
        const value = localStorage.getItem(key);
        return value === null ? false : JSON.parse(value);
    } catch {
        return false;
    }
};

export const removeItem = (key)=>{
    localStorage.removeItem(key)
}
