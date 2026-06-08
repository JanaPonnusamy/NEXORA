import { create } from "zustand";

export const useExportStore = create((set) => ({

  selectedSuppliers:[

    {
      id:1,
      name:"MEDPLUS",
      count:132,
      amount:"₹42,180",
      checked:true
    },

    {
      id:2,
      name:"APOLLO",
      count:42,
      amount:"₹11,250",
      checked:true
    },

    {
      id:3,
      name:"LIFELINE",
      count:88,
      amount:"₹21,900",
      checked:true
    }
  ],

  exportLoading:false,

  exportCompleted:false,

  setExportLoading:(value) => {

    set({
      exportLoading:value
    });
  },

  setExportCompleted:(value) => {

    set({
      exportCompleted:value
    });
  },

  toggleSupplier:(id) => {

    set((state) => ({

      selectedSuppliers:
        state.selectedSuppliers.map((item) => {

          if(item.id === id){

            return {

              ...item,

              checked:!item.checked
            };
          }

          return item;
        })
    }));
  }

}));
