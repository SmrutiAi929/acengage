"use client";

import React, {
  createContext,
  useContext,
  useState,
  FC,
  PropsWithChildren,
  useCallback,
} from "react";

export interface DataPoint {
  id: string;
  name: string;
  value: string | null;
  status: "pending" | "captured" | "verified";
  hidden?: boolean;
  timestamp?: Date;
}

type DataSchemaKey = "aceNgageExit";

interface DataPointTemplate {
  id: string;
  name: string;
  hidden?: boolean;
}

interface DataSchemaDefinition {
  label: string;
  subtitle: string;
  downloadPrefix: string;
  dataPoints: DataPointTemplate[];
}

const DATA_SCHEMAS: Record<DataSchemaKey, DataSchemaDefinition> = {
  aceNgageExit: {
    label: "Exit Interview Scheduling",
    subtitle: "AceNgage · GSK Campaign",
    downloadPrefix: "acengage-exit-scheduling",
    dataPoints: [
      { id: "availability_date", name: "Confirmed Interview Date" },
      { id: "availability_time", name: "Confirmed Interview Time" },
      { id: "preferred_channel", name: "Preferred Contact Channel" },
      { id: "preferred_contact_number", name: "Preferred Contact Number" },
      { id: "alternate_contact_number", name: "Alternate Contact Number", hidden: true },
      { id: "hr_confirmation_requested", name: "HR Confirmation Requested" },
      { id: "follow_up_notes", name: "Additional Notes / Reasons", hidden: true },
      { id: "employee_name", name: "Employee Name", hidden: true },
    ],
  },
};

const initialiseDataPoints = (schemaKey: DataSchemaKey) =>
  DATA_SCHEMAS[schemaKey].dataPoints.map<DataPoint>((point) => ({
    ...point,
    value: null,
    status: "pending",
  }));

const toTitleCase = (value: string) =>
  value
    .split(/[_-]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

interface DataCollectionContextValue {
  capturedData: DataPoint[];
  captureDataPoint: (
    dataId: string,
    value: string,
    status?: "captured" | "verified"
  ) => void;
  updateDataPoint: (dataId: string, updates: Partial<DataPoint>) => void;
  resetAllData: () => void;
  getCompletionPercentage: () => number;
  getCapturedCount: () => number;
  exportData: () => any;
  activeSchemaKey: DataSchemaKey;
  schemaDefinition: DataSchemaDefinition;
  setActiveSchema: (schemaKey: DataSchemaKey) => void;
}

const DataCollectionContext = createContext<
  DataCollectionContextValue | undefined
>(undefined);

export const useDataCollection = () => {
  const context = useContext(DataCollectionContext);
  if (context === undefined) {
    throw new Error("useDataCollection must be used within a DataCollectionProvider");
  }
  return context;
};

export const DataCollectionProvider: FC<PropsWithChildren> = ({ children }) => {
  const [activeSchemaKey, setActiveSchemaKey] =
    useState<DataSchemaKey>("aceNgageExit");
  const [capturedData, setCapturedData] = useState<DataPoint[]>(() =>
    initialiseDataPoints("aceNgageExit")
  );

  const setActiveSchema = useCallback((schemaKey: DataSchemaKey) => {
    setActiveSchemaKey(schemaKey);
    setCapturedData(initialiseDataPoints(schemaKey));
  }, []);

  const captureDataPoint = useCallback(
    (
      dataId: string,
      value: string,
      status: "captured" | "verified" = "captured"
    ) => {
      console.log(`[DataCollection] Capturing ${dataId}: ${value}`);
      setCapturedData((prev) => {
        const targetIndex = prev.findIndex((item) => item.id === dataId);
        if (targetIndex === -1) {
          return [
            ...prev,
            {
              id: dataId,
              name: toTitleCase(dataId),
              value,
              status,
              hidden: false,
              timestamp: new Date(),
            },
          ];
        }
        const updated = [...prev];
        updated[targetIndex] = {
          ...updated[targetIndex],
          value,
          status,
          timestamp: new Date(),
        };
        return updated;
      });
    },
    []
  );

  const updateDataPoint = useCallback(
    (dataId: string, updates: Partial<DataPoint>) => {
      setCapturedData((prev) =>
        prev.map((item) =>
          item.id === dataId
            ? { ...item, ...updates, timestamp: new Date() }
            : item
        )
      );
    },
    []
  );

  const resetAllData = useCallback(() => {
    setCapturedData(initialiseDataPoints(activeSchemaKey));
  }, [activeSchemaKey]);

  const getCompletionPercentage = useCallback(() => {
    if (capturedData.length === 0) {
      return 0;
    }
    const capturedCount = capturedData.filter(
      (item) =>
        !item.hidden &&
        (item.status === "captured" || item.status === "verified")
    ).length;
    const totalVisible = capturedData.filter((item) => !item.hidden).length;
    if (totalVisible === 0) {
      return 0;
    }
    return Math.round((capturedCount / totalVisible) * 100);
  }, [capturedData]);

  const getCapturedCount = useCallback(() => {
    return capturedData.filter(
      (item) =>
        !item.hidden &&
        (item.status === "captured" || item.status === "verified")
    ).length;
  }, [capturedData]);

  const exportData = useCallback(() => {
    return capturedData
      .filter((item) => item.value && !item.hidden)
      .reduce((acc, item) => {
        acc[item.name] = {
          value: item.value,
          timestamp: item.timestamp?.toISOString(),
          status: item.status,
        };
        return acc;
      }, {} as Record<string, { value: string | null; timestamp?: string; status: string }>);
  }, [capturedData]);

  const contextValue: DataCollectionContextValue = {
    capturedData,
    captureDataPoint,
    updateDataPoint,
    resetAllData,
    getCompletionPercentage,
    getCapturedCount,
    exportData,
    activeSchemaKey,
    schemaDefinition: DATA_SCHEMAS[activeSchemaKey],
    setActiveSchema,
  };

  return (
    <DataCollectionContext.Provider value={contextValue}>
      {children}
    </DataCollectionContext.Provider>
  );
};