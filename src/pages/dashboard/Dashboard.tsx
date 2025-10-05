import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { Card, CardHeader } from "../../components/Card";
import Badge from "../../components/Badge";
import type { ClaimDto, PagedResult } from "../../types/dto";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RTooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import dayjs from "dayjs";
import numeral from "numeral";

const COLORS_STATUS = ["#FBBF24", "#10B981", "#EF4444"]; // Pending, Approved, Rejected
const COLORS_CAT = ["#F87171", "#FBBF24", "#34D399"];   // Transport, Meals, Lodging

type QueueRow = { code: string; employee: string; category: string; amount: number; submitted: string; status: string; };

export default function Dashboard() {
  const [claims, setClaims] = useState<ClaimDto[]>([]);
  const [queue, setQueue] = useState<QueueRow[]>([]);

  useEffect(() => {
    const from = dayjs().startOf("year").toISOString();
    const to = dayjs().endOf("year").toISOString();
    Promise.all([
      api.get<PagedResult<ClaimDto>>("/api/claims", { params: { page: 1, limit: 999, from, to }}),
      api.get<PagedResult<ClaimDto>>("/api/claims", { params: { page: 1, limit: 10, status: "PENDING" }}),
    ]).then(([all, pending]) => {
      setClaims(all.data.data);
      setQueue(pending.data.data.map(c => ({
        code: `CLM-${String(c.id).padStart(4,"0")}`,
        employee: `EMP-${c.employeeId}`,
        category: c.items[0]?.category ?? "-",
        amount: c.totalAmount,
        submitted: c.submittedAt ? dayjs(c.submittedAt).format("M/D/YYYY") : "-",
        status: c.status
      })));
    });
  }, []);

  const dataStatus = useMemo(() => {
    const g = { PENDING:0, APPROVED:0, REJECTED:0 };
    for (const c of claims) (g as any)[c.status] = ((g as any)[c.status] ?? 0) + 1;
    return [{name:"Pending",value:g.PENDING},{name:"Approved",value:g.APPROVED},{name:"Rejected",value:g.REJECTED}];
  }, [claims]);

  const dataCategory = useMemo(() => {
    const cat: Record<string, number> = {};
    for (const c of claims) for (const it of c.items) cat[it.category] = (cat[it.category] ?? 0) + it.amount;
    const order = ["Transport","Meals","Lodging"];
    return Object.entries(cat).sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0])).map(([k,v])=>({name:k,value:v}));
  }, [claims]);

  const dataMonthly = useMemo(() => {
    const m = Array.from({length:12}, (_,i)=>({ month: dayjs().month(i).format("MMM"), total: 0 }));
    for (const c of claims) {
      const dt = dayjs(c.createdAt);
      if (dt.year() === dayjs().year()) m[dt.month()].total += c.totalAmount;
    }
    return m;
  }, [claims]);

  return (
    <div className="stack">
      <div>
        <div className="text-xl font-bold">Expense Dashboard</div>
        <div className="text-muted mt--2">Overview of claims and your approval queue</div>
      </div>

      <div className="grid-2">
        <Card>
          <CardHeader title="Claims by Status" subtitle="Distribution of claims" />
          <div className="h-240">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={dataStatus} dataKey="value" nameKey="name" innerRadius={70} outerRadius={100}>
                  {dataStatus.map((_, i)=>(<Cell key={i} fill={COLORS_STATUS[i % COLORS_STATUS.length]} />))}
                </Pie>
                <RTooltip formatter={(v:any, n:any)=>[v, n]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-8" style={{fontSize:12}}>
            <LegendDot color={COLORS_STATUS[0]} text="Pending" />
            <LegendDot color={COLORS_STATUS[1]} text="Approved" />
            <LegendDot color={COLORS_STATUS[2]} text="Rejected" />
          </div>
        </Card>

        <Card>
          <CardHeader title="Expenses by Category" subtitle="Current year totals" />
          <div className="h-240">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={dataCategory} dataKey="value" nameKey="name" innerRadius={70} outerRadius={100}>
                  {dataCategory.map((_, i)=>(<Cell key={i} fill={COLORS_CAT[i % COLORS_CAT.length]} />))}
                </Pie>
                <RTooltip formatter={(v:any, n:any)=>[numeral(v).format("$0,0.00"), n]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-8" style={{fontSize:12}}>
            {dataCategory.map((d,i)=> <LegendDot key={i} color={COLORS_CAT[i % COLORS_CAT.length]} text={d.name} />)}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Total Amount per Month" subtitle="Current year" />
        <div className="h-300">
          <ResponsiveContainer>
            <BarChart data={dataMonthly} margin={{left:8, right:8}}>
              <CartesianGrid vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="month" tickLine={false} />
              <YAxis tickFormatter={(v)=>"$"+numeral(v).format("0,0")} />
              <RTooltip formatter={(v:any)=>"$"+numeral(v).format("0,0.00")} />
              <Bar dataKey="total" radius={[8,8,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <CardHeader title="Manager Approval Queue" subtitle="Pending claims awaiting your approval" />
        <div style={{overflowX:"auto"}}>
          <table className="table">
            <thead>
              <tr>
                <th>Claim</th><th>Employee</th><th>Category</th><th>Amount</th><th>Submitted</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((r,i)=>(
                <tr key={i}>
                  <td>{r.code}</td>
                  <td>{r.employee}</td>
                  <td>{r.category}</td>
                  <td>{numeral(r.amount).format("$0,0.00")}</td>
                  <td>{r.submitted}</td>
                  <td><Badge text="Pending" tone="yellow" /></td>
                </tr>
              ))}
              {queue.length===0 && (
                <tr><td colSpan={6} style={{padding:"10px 12px", color:"#6b7280"}}>No pending approvals.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function LegendDot({color, text}:{color:string; text:string}) {
  return (
    <span style={{display:"inline-flex", alignItems:"center", gap:8, fontSize:12}}>
      <span style={{width:10, height:10, borderRadius:999, background: color}} />
      <span>{text}</span>
    </span>
  );
}
