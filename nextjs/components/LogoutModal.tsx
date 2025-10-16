"use client";

interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function LogoutModal({
  isOpen,
  onClose,
  onConfirm,
}: LogoutModalProps) {
  if (!isOpen) return null;

  return (
    <dialog open className="modal">
      <div className="modal-box">
        <h3 className="font-bold text-lg">Konfirmasi Logout</h3>
        <p className="py-4">Apakah kamu yakin ingin keluar?</p>
        <div className="modal-action">
          <button
            onClick={onConfirm}
            className="btn btn-error text-white hover:opacity-90"
          >
            Logout
          </button>
          <button onClick={onClose} className="btn">
            Batal
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={onClose}>close</button>
      </form>
    </dialog>
  );
}
