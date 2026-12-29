import { useEffect, useRef } from "react";

const ConfirmDialog = ({ message, onDecision }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      onCancel={(event) => {
        event.preventDefault();
        onDecision(false);
      }}
      className="theme-content m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-gray-800 shadow-xl backdrop:bg-black/50"
    >
      <div className="p-6">
        <h2 id="confirm-title" className="text-lg font-bold">Confirm deletion</h2>
        <p id="confirm-message" className="mt-2 text-sm text-gray-600">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button autoFocus type="button" onClick={() => onDecision(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Cancel
          </button>
          <button type="button" onClick={() => onDecision(true)} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">
            Delete
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;
