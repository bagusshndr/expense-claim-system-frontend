import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { auth } from "../../lib/auth";
import type { PagedResult, ClaimDto } from "../../types/dto";
import numeral from "numeral";

type NewItem = { itemDate: string; category: string; description?: string; amount: number; };

export default function ClaimsPage() {
  const me = auth.profile();
  const isManager = me?.roles?.includes("MANAGER") || me?.roles?.includes("ADMIN");

  const [list, setList] = useState<ClaimDto[]>([]);
  async function load() {
    const { data } = await api.get<PagedResult<ClaimDto>>("/api/claims", { params: { page: 1, limit: 50 } });
    setList(data.data);
  }
  useEffect(() => { load(); }, []);

  // ---------- Create Single ----------
  const [title, setTitle] = useState("");
  const [employeeId, setEmployeeId] = useState<number>(me?.userId ?? 1);
  const [managerId, setManagerId] = useState<number>(me?.userId ?? 2);
  const [items, setItems] = useState<NewItem[]>([
    { itemDate: new Date().toISOString().slice(0,10), category: "Transport", description: "Taxi", amount: 100000 }
  ]);
  const [file, setFile] = useState<File | null>(null);

  function addItem() {
    setItems([...items, { itemDate: new Date().toISOString().slice(0,10), category: "Meals", amount: 50000 }]);
  }
  function updateItem(i:number, k:keyof NewItem, v:any){ const n=[...items]; (n[i] as any)[k]=v; setItems(n); }
  function removeItem(i:number){ setItems(items.filter((_,idx)=>idx!==i)); }

  async function createSingle() {
    if (!title.trim()) return;
    const body = { employeeId, managerId, title, description: "", items: items.map(i=>({ ...i, amount: Number(i.amount||0) })) };
    const { data: created } = await api.post<ClaimDto>("/api/claims", body); // backend: create => DRAFT

    // (Optional) upload receipt jika ada endpoint upload multipart:
    if (file) {
      const fd = new FormData();
      fd.append("file", file);
      // pilih salah satu endpoint yang kamu implement di backend:
      // a) upload multipart:
      try {
        await api.post(`/api/claims/${created.id}/receipt`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      } catch {
        // b) fallback: kalau belum ada endpoint upload, tapi kamu pakai metadata AttachReceiptDto,
        //   maka abaikan upload di sini (atau tampilkan pesan).
        console.warn("Upload endpoint not available; implement /api/claims/{id}/receipt (multipart) di backend.");
      }
    }

    setTitle(""); setItems([]); setFile(null);
    await load();
  }

  // ---------- Bulk ----------
  const [bulkJson, setBulkJson] = useState("");
  async function createBulk() {
    try {
      const claims = JSON.parse(bulkJson); // array of CreateClaimDto
      await api.post("/api/claims/bulk", { claims });
      setBulkJson("");
      await load();
    } catch {
      alert("Bulk JSON invalid.\nContoh: [{\"employeeId\":1,\"managerId\":2,\"title\":\"Trip\",\"items\":[{\"itemDate\":\"2025-10-01\",\"category\":\"Meals\",\"amount\":80000}]}]");
    }
  }

  // ---------- Actions ----------
  async function submitQuick(c: ClaimDto) {
    await api.post(`/api/claims/${c.id}/submit`, { note: "Please review" }, { params: { actionByUserId: c.employeeId } });
    await load();
  }
  async function approveQuick(c: ClaimDto) {
    await api.post(`/api/claims/${c.id}/decide`, { actionByUserId: c.managerId || me?.userId, approve: true, note: "OK" });
    await load();
  }
  async function rejectQuick(c: ClaimDto) {
    await api.post(`/api/claims/${c.id}/decide`, { actionByUserId: c.managerId || me?.userId, approve: false, note: "Not approved" });
    await load();
  }

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
      <h2 style={{ textAlign:"center", margin:"8px 0 16px" }}>Claims</h2>

      {/* ---------- New Claim ---------- */}
      <div className="card" style={{ margin:"0 auto 16px", borderRadius:14 }}>
        <div style={{ fontWeight:700, marginBottom:10 }}>New Claim</div>

        <div className="form-row">
          <div className="form-field">
            <label className="form-label">Title</label>
            <input className="input" placeholder="e.g. Trip Jakarta" value={title} onChange={(e)=>setTitle(e.target.value)} />
            <div className="hint">Judul singkat untuk klaim ini.</div>
          </div>
          <div className="form-field" style={{maxWidth:160}}>
            <label className="form-label">Employee ID</label>
            <input className="input" type="number" value={employeeId} onChange={(e)=>setEmployeeId(Number(e.target.value))}/>
            <div className="hint">Pemilik klaim.</div>
          </div>
          <div className="form-field" style={{maxWidth:160}}>
            <label className="form-label">Manager ID</label>
            <input className="input" type="number" value={managerId} onChange={(e)=>setManagerId(Number(e.target.value))}/>
            <div className="hint">Approver.</div>
          </div>
          <div className="form-field" style={{maxWidth:280}}>
            <label className="form-label">Receipt (image/pdf)</label>
            <input className="input" type="file" accept="image/*,application/pdf" onChange={(e)=>setFile(e.target.files?.[0] ?? null)}/>
            <div className="hint">Satu file untuk seluruh claim (opsional).</div>
          </div>
          <div style={{ alignSelf:"end" }}>
            <button className="btn" onClick={createSingle} disabled={!title.trim()}>Create</button>
          </div>
        </div>

        {/* Items editor */}
        <div className="card" style={{ marginTop:12, background:"#fafafa" }}>
          <div style={{fontWeight:600, marginBottom:6}}>Items</div>
          {items.map((it, idx)=>(
            <div key={idx} className="form-row" style={{alignItems:"end"}}>
              <div className="form-field" style={{maxWidth:150}}>
                <label className="form-label">Date</label>
                <input className="input" type="date" value={it.itemDate}
                  onChange={e=>updateItem(idx, "itemDate", e.target.value)}/>
              </div>
              <div className="form-field" style={{maxWidth:180}}>
                <label className="form-label">Category</label>
                <input className="input" value={it.category} onChange={e=>updateItem(idx,"category",e.target.value)}/>
              </div>
              <div className="form-field">
                <label className="form-label">Description</label>
                <input className="input" value={it.description ?? ""} onChange={e=>updateItem(idx,"description",e.target.value)}/>
              </div>
              <div className="form-field" style={{maxWidth:160}}>
                <label className="form-label">Amount</label>
                <input className="input" type="number" value={it.amount}
                  onChange={e=>updateItem(idx,"amount", Number(e.target.value||0))}/>
              </div>
              <button className="btn" onClick={()=>removeItem(idx)} style={{background:"#991B1B"}}>Remove</button>
            </div>
          ))}
          <button className="btn-secondary" onClick={addItem} style={{marginTop:8}}>+ Add Item</button>
        </div>
      </div>

      {/* ---------- Bulk JSON ---------- */}
      <div className="card" style={{marginBottom:16}}>
        <div style={{fontWeight:700, marginBottom:8}}>Create Bulk (JSON)</div>
        <textarea
          className="input"
          rows={5}
          placeholder='[{"employeeId":1,"managerId":2,"title":"Trip","items":[{"itemDate":"2025-10-01","category":"Meals","amount":80000}]}]'
          value={bulkJson}
          onChange={(e)=>setBulkJson(e.target.value)}
          style={{width:"100%"}}
        />
        <div style={{marginTop:8}}>
          <button className="btn" onClick={createBulk}>Create Bulk</button>
        </div>
      </div>

      {/* ---------- List ---------- */}
      <table className="table">
        <thead>
          <tr>
            <th style={{width:90}}>ID</th>
            <th>Title</th>
            <th style={{width:140}}>Status</th>
            <th style={{width:140}}>Total</th>
            <th style={{width:360}}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {list.map(c=>{
            const canSubmit = c.status==="DRAFT" && c.employeeId===me?.userId;
            const canDecide = c.status==="PENDING" && isManager && (c.managerId===me?.userId || isManager);
            return (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td><Link to={`/claims/${c.id}`}>{c.title}</Link></td>
                <td>{c.status}</td>
                <td>{numeral(c.totalAmount).format("0,0.00")}</td>
                <td style={{display:"flex", gap:8, flexWrap:"wrap"}}>
                  <Link className="btn" to={`/claims/${c.id}`} style={{background:"#334155"}}>Open</Link>
                  {/* link receipt (kalau ada GET /api/claims/{id}/receipt) */}
                  <a className="btn-secondary" href={`${import.meta.env.VITE_API_BASE}/api/claims/${c.id}/receipt`} target="_blank" rel="noreferrer">Receipt</a>
                  {canSubmit && <button className="btn" onClick={()=>submitQuick(c)}>Submit</button>}
                  {canDecide && <>
                    <button className="btn" onClick={()=>approveQuick(c)}>Approve</button>
                    <button className="btn" onClick={()=>rejectQuick(c)} style={{background:"#991B1B"}}>Reject</button>
                  </>}
                </td>
              </tr>
            );
          })}
          {list.length===0 && <tr><td colSpan={5} style={{padding:12, color:"#64748b"}}>No data</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
