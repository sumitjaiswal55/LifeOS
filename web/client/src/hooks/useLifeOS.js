
import { useCallback, useEffect, useState } from "react";
import { getLifeOSData, saveLifeOSData } from "../data/storage";

export default function useLifeOS() {
  const [data, setData] = useState(getLifeOSData);

  useEffect(() => {
    saveLifeOSData(data);
  }, [data]);

  const updateSection = useCallback((section, value) => {
    setData(prev => ({
      ...prev,
      [section]:
        typeof value === "function"
          ? value(prev[section])
          : value,
    }));
  }, []);

  const addItem = useCallback((section, item) => {
    setData(prev => ({
      ...prev,
      [section]: [...prev[section], {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        ...item,
      }],
    }));
  }, []);

  const removeItem = useCallback((section, id) => {
    setData(prev => ({
      ...prev,
      [section]: prev[section].filter(item => item.id !== id),
    }));
  }, []);

  return {
    data,
    setData,
    updateSection,
    addItem,
    removeItem,
  };
}
