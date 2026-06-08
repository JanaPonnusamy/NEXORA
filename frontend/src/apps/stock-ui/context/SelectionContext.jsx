import { createContext, useContext, useState } from "react";

const SelectionContext = createContext();

export const SelectionProvider = ({ children }) => {
  const [selectedStore, setSelectedStore] = useState("NMW");
  const [selectedProduct, setSelectedProduct] = useState(null);

  return (
    <SelectionContext.Provider value={{
      selectedStore,
      setSelectedStore,
      selectedProduct,
      setSelectedProduct
    }}>
      {children}
    </SelectionContext.Provider>
  );
};

export const useSelection = () => useContext(SelectionContext);
