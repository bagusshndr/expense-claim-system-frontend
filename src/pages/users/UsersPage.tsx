import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { PagedResult, UserDto, CreateUserDto } from "../../types/dto";

export default function UsersPage() {
  const [list, setList] = useState<UserDto[]>([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  async function load() {
    const { data } = await api.get<PagedResult<UserDto>>("/api/users", { params: { page: 1, limit: 20 }});
    setList(data.data);
  }
  useEffect(() => { load(); }, []);

  async function addUser() {
    const payload: CreateUserDto = { fullName, email };
    await api.post<UserDto>("/api/users", payload);
    setFullName(""); setEmail(""); load();
  }

  async function remove(id: number) {
    await api.delete(`/api/users/${id}`); load();
  }

  return (
    <div>
      <h2>Users</h2>
      <div style={{ margin: "8px 0" }}>
        <input placeholder="Full name" value={fullName} onChange={e=>setFullName(e.target.value)} />
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <button onClick={addUser}>Add</button>
      </div>

      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Email</th><th/></tr></thead>
        <tbody>
          {list.map(u=>(
            <tr key={u.id}>
              <td>{u.id}</td><td>{u.fullName}</td><td>{u.email}</td>
              <td><button onClick={()=>remove(u.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
