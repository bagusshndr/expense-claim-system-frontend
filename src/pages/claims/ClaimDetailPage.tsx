import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../../lib/api";
import { auth } from "../../lib/auth";
import type { ClaimDto, ClaimItemDto, ClaimReceiptDto } from "../../types/dto";
import dayjs from "dayjs";
import numeral from "numeral";

export default function ClaimDetailPage() {
  const { id } = useParams();
  const claimId = Number(id);
  const me = auth.profile();

  const [claim, setClaim] = useState<ClaimDto | null>(null);
  const [receipts, setReceipts] = useState<ClaimReceiptDto[]>([]);
  const [newItem, setNewItem] = useState<Partial<ClaimItemDto>>({
    itemDate: dayjs().format("YYYY-MM-DD"), category: "Transport", amount: 0
  });
  const [file, setFile] = useState<File | null>(null);

  async function load() {
    const { data } = await api.get<ClaimDto>(`/api/claims/${claimId}`);
    setClaim(data);
    try {
      const r = await api.get<ClaimReceiptDto[]>(`/api/claims/${claimId}/receipts`);
      setReceipts(r.data);
    } catch { /* optional endpoint */ }
  }
  useEffect(()=>{ load(); }, [claimId]);

  // Items
  async function addItem() {
    await api.post(`/api/claims/${claimId}/items`, {
      itemDate: newItem.itemDate,
      category: newItem.category,
      description: newItem.description,
      amount: Number(newItem.amount || 0)
    });
    setNewItem({ itemDate: dayjs().format("YYYY-MM-DD"), category:"Transport", amount:0 });
    await load();
  }

  // Submit / Decide
  async function submit() {
    await api.post(`/api/claims/${claimId}/submit`, { note: "Please review" }, { params: { actionByUserId: claim?.employeeId }});
    await load();
  }
  async function approve() {
    await api.post(`/api/claims/${claimId}/decide`, { actionByUserId: claim?.managerId || me?.userId, approve: true, note: "OK" });
    await load();
  }
  async function reject() {
    await api.post(`/api/claims/${claimId}/decide`, { actionByUserId: claim?.managerId || me?.userId, approve: false, note: "Need receipt" });
    await load();
  }

  // Upload receipt (multipart)
  async function uploadReceipt() {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      await api.post(`/api/claims/${claimId}/receipt`, fd, { headers: { "Content-Type": "multipart/form-data" } });
    } catch {
      alert("Upload endpoint belum ada. Tambahkan POST /api/claims/{id}/receipt (multipart) di backend.");
      return;
    }
    setFile(null);
    await load();
  }

  if (!claim) return <p>Loading...</p>;

  const isDraft = claim.status === "DRAFT";
  const isPending = claim.status === "PENDING";
  const isManager = me?.roles?.includes("MANAGER") || me?.roles?.includes("ADMIN");

  return (
    <div style={{maxWidth: 900, margin:"0 auto"}}>
      <div className="card" style={{marginBottom:12}}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
          <h2>Claim #{claim.id} — {claim.title}</h2>
          <div style={{display:"flex", gap:8}}>
            <button className="btn" onClick={submit} disabled={!isDraft}>Submit</button>
            <button className="btn" onClick={approve} disabled={!(isManager && isPending)}>Approve</button>
            <button className="btn" onClick={reject} disabled={!(isManager && isPending)} style={{background:"#991B1B"}}>Reject</button>
          </div>
        </div>
        <p>Status: <b>{claim.status}</b> | Total: <b>{numeral(claim.totalAmount).format("0,0.00")}</b></p>
      </div>

      <div className="card" style={{marginBottom:12}}>
        <div style={{fontWeight:700, marginBottom:8}}>Items</div>
        <table className="table">
          <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th></tr></thead>
          <tbody>
            {claim.items.map(i=>(
              <tr key={i.id}>
                <td>{dayjs(i.itemDate).format("YYYY-MM-DD")}</td>
                <td>{i.category}</td>
                <td>{i.description}</td>
                <td>{numeral(i.amount).format("0,0.00")}</td>
              </tr>
            ))}
            {claim.items.length===0 && <tr><td colSpan={4} style={{padding:10, color:"#64748b"}}>No items</td></tr>}
          </tbody>
        </table>

        {isDraft && (
          <div className="form-row" style={{marginTop:8}}>
            <div className="form-field" style={{maxWidth:160}}>
              <label className="form-label">Date</label>
              <input className="input" type="date" value={newItem.itemDate || ""} onChange={(e)=>setNewItem({...newItem, itemDate:e.target.value})}/>
            </div>
            <div className="form-field" style={{maxWidth:200}}>
              <label className="form-label">Category</label>
              <input className="input" value={newItem.category || ""} onChange={(e)=>setNewItem({...newItem, category:e.target.value})}/>
            </div>
            <div className="form-field">
              <label className="form-label">Description</label>
              <input className="input" value={newItem.description || ""} onChange={(e)=>setNewItem({...newItem, description:e.target.value})}/>
            </div>
            <div className="form-field" style={{maxWidth:160}}>
              <label className="form-label">Amount</label>
              <input className="input" type="number" value={newItem.amount || 0} onChange={(e)=>setNewItem({...newItem, amount:Number(e.target.value||0)})}/>
            </div>
            <div style={{alignSelf:"end"}}>
              <button className="btn" onClick={addItem}>Add Item</button>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div style={{fontWeight:700, marginBottom:8}}>Receipt</div>
        <div style={{display:"flex", gap:12, alignItems:"center", flexWrap:"wrap"}}>
          <a className="btn-secondary" href={`${import.meta.env.VITE_API_BASE}/api/claims/${claimId}/receipt`} target="_blank" rel="noreferrer">
            Open current receipt
          </a>
          <input type="file" className="input" style={{maxWidth:300}} accept="image/*,application/pdf" onChange={(e)=>setFile(e.target.files?.[0] ?? null)}/>
          <button className="btn" onClick={uploadReceipt} disabled={!file}>Upload/Replace</button>
        </div>

        {receipts.length > 0 && (
          <>
            <div className="hint" style={{marginTop:8}}>Upload history:</div>
            <ul style={{margin:0, paddingLeft:18}}>
              {receipts.map(r=>(
                <li key={r.id}>{r.fileName} — {dayjs(r.uploadedAt).format("YYYY-MM-DD HH:mm")}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
