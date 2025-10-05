import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { RoleDto, CreateRoleDto } from "../../types/dto";

export default function RolesPage() {
  const [list, setList] = useState<RoleDto[]>([]);
  const [name, setName] = useState("");

  async function load() {
    const { data } = await api.get<RoleDto[]>("/api/roles");
    setList(data);
  }
  useEffect(()=>{ load(); }, []);

  async function addRole() {
    const payload: CreateRoleDto = { name };
    await api.post<RoleDto>("/api/roles", payload);
    setName(""); load();
  }
  async function remove(id: number) { await api.delete(`/api/roles/${id}`); load(); }

  return (
    <div>
      <h2>Roles</h2>
      <input placeholder="Role name" value={name} onChange={e=>setName(e.target.value)} />
      <button onClick={addRole}>Add</button>

      <ul>
        {list.map(r=>(
          <li key={r.id}>
            {r.name} <button onClick={()=>remove(r.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
