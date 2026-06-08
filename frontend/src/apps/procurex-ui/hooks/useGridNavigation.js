export default function useGridNavigation() {

  const moveNextRow = () => {

    console.log(
      "[GRID NAV] NEXT ROW"
    );
  };

  const movePreviousRow = () => {

    console.log(
      "[GRID NAV] PREVIOUS ROW"
    );
  };

  const focusGrid = () => {

    console.log(
      "[GRID NAV] FOCUS GRID"
    );
  };

  return {

    moveNextRow,
    movePreviousRow,
    focusGrid
  };
}
