
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  getLifeOSData,
  saveLifeOSData,
} from "../data/storage";

const LifeOSContext = createContext(null);

export function LifeOSProvider({ children }) {
  const [data, setData] = useState(getLifeOSData);

  // Persist whenever central state changes
  useEffect(() => {
    saveLifeOSData(data);
  }, [data]);

  // Add a new capture
  const addCapture = useCallback((capture) => {
    const newCapture = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      completed: false,
      priority: "Medium",
      ...capture,
    };

    setData((prev) => ({
      ...prev,
      captures: [newCapture, ...prev.captures],
    }));

    return newCapture;
  }, []);

  // Update an existing capture
  const updateCapture = useCallback((id, updates) => {
    setData((prev) => ({
      ...prev,
      captures: prev.captures.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  }, []);

  // Delete a capture
  const deleteCapture = useCallback((id) => {
    setData((prev) => ({
      ...prev,
      captures: prev.captures.filter((item) => item.id !== id),
    }));
  }, []);

  // Update any module section
  const updateSection = useCallback((section, value) => {
    setData((prev) => ({
      ...prev,
      [section]:
        typeof value === "function"
          ? value(prev[section])
          : value,
    }));
  }, []);

  return (
    <LifeOSContext.Provider
      value={{
        data,
        setData,
        addCapture,
        updateCapture,
        deleteCapture,
        updateSection,
      }}
    >
      {children}
    </LifeOSContext.Provider>
  );
}

export function useLifeOS() {
  const context = useContext(LifeOSContext);

  if (!context) {
    throw new Error("useLifeOS must be used inside LifeOSProvider");
  }

  return context;
}
