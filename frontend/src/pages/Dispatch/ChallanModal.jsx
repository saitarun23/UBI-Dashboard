import Modal from "../../components/common/Modal";

const num = (v) => Number(v || 0).toLocaleString("en-IN");

export default function ChallanModal({ ship, onClose }) {
  if (!ship) return null;

  const date = ship.dispatchedAt
    ? new Date(ship.dispatchedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : "-";

  return (
    <Modal open title="Delivery challan" subtitle={ship.challanNo} onClose={onClose}>
      <div className="dp-paper">
        <div className="dp-paper-head">
          <div>
            <strong>Urmila Bhupathi Raju Industries</strong>
            <span>Flexible packaging and printing</span>
          </div>
          <div className="dp-paper-no">
            <b>DELIVERY CHALLAN</b>
            <span>{ship.challanNo}</span>
            <span>{date}</span>
          </div>
        </div>

        <div className="dp-paper-grid">
          <div>
            <small>Deliver to</small>
            <b>{ship.customer}</b>
            <span>{ship.destination}</span>
          </div>
          <div>
            <small>References</small>
            <span>Sales order: {ship.soId}</span>
            <span>Invoice: {ship.invoiceNo || "Not entered"}</span>
            <span>Packing list: {ship.packingList || "-"}</span>
          </div>
          <div>
            <small>Transport</small>
            <span>{ship.transporter}</span>
            <span>Vehicle: {ship.vehicle || "-"}</span>
            <span>Driver: {ship.driver || "-"}</span>
          </div>
        </div>

        <table className="dp-paper-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Batch</th>
              <th>Cartons</th>
              <th>Weight</th>
              <th>Quantity</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{ship.product}</td>
              <td>{ship.batch || "-"}</td>
              <td>{num(ship.cartons)}</td>
              <td>{ship.weightKg ? `${num(ship.weightKg)} kg` : "-"}</td>
              <td>{num(ship.qty)} units</td>
            </tr>
          </tbody>
        </table>

        <p className="dp-paper-note">Please check the goods and sign the copy. This is a delivery challan, not a tax invoice.</p>

        <div className="dp-paper-sign">
          <span>Prepared by</span>
          <span>Driver</span>
          <span>Received by</span>
        </div>
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
}