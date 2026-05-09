import '../../styles/modal.css';

export function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <>
      <div className="overlay open" onClick={onClose}></div>
      <div className="modal open">
        <div className="modal-content">
          <button className="modal-close icon-cancel-circled" onClick={onClose}></button>
          {title && <h3>{title}</h3>}
          {children}
        </div>
      </div>
    </>
  );
}

export function Overlay() {
  return <div className="overlay"></div>;
}
