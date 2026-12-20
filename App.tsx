import { useEffect, useMemo, useState } from "react";
import { LayoutDashboard, ClipboardList, Wallet, Package, Users, Plus, RefreshCw } from "lucide-react";

const API = (import.meta as any).env.VITE_API_URL || "";
type Service = { id: string; name: string; category: string; standardPrice: string | null; increasedPrice: string | null; reducedPrice: string | null };
type Request = { id: string; number: number; clientName: string; status: string; total: string; priceType: string; createdAt: string };
const priceLabels: Record<string,string> = { STANDARD:"Стандартный", INCREASED:"Повышенный", REDUCED:"Пониженный" };

export default function App() {
  const [tab,setTab] = useState("Главная");
  const [services,setServices] = useState<Service[]>([]);
  const [requests,setRequests] = useState<Request[]>([]);
  const [busy,setBusy] = useState(false);
  const [show,setShow] = useState(false);
  const [client,setClient] = useState("");
  const [price,setPrice] = useState("STANDARD");
  const [selected,setSelected] = useState<string[]>([]);
  const [error,setError] = useState("");
  async function load() {
    setBusy(true);
    try {
      const [s,r] = await Promise.all([fetch(`${API}/api/services`),fetch(`${API}/api/requests`)]);
      if (!s.ok || !r.ok) throw new Error("API недоступен");
      setServices(await s.json()); setRequests(await r.json());
    } catch { setError("Не удалось связаться с сервером. Проверьте адрес API и подключение базы."); }
    finally { setBusy(false); }
  }
  useEffect(()=>{load();},[]);
  const total = useMemo(()=>selected.reduce((sum,id)=>{const s=services.find(x=>x.id===id); if(!s)return sum; const raw=price==="INCREASED"?s.increasedPrice:price==="REDUCED"?s.reducedPrice:s.standardPrice; return sum+Number(raw||0);},0),[selected,services,price]);
  async function create() {
    if(!client.trim() || !selected.length) return;
    const response=await fetch(`${API}/api/requests`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({clientName:client,priceType:price,items:selected.map(serviceId=>({serviceId,quantity:1}))})});
    if(!response.ok){setError("Не удалось создать заявку. Проверьте настройки сервера.");return;}
    setShow(false);setClient("");setSelected([]);setError("");await load();
  }
  const nav=[["Главная",LayoutDashboard],["Заявки",ClipboardList],["Финансы",Wallet],["Склад",Package],["Команда",Users]] as const;
  return <div className="shell"><aside><div className="brand"><span>N</span><b>NEXUS<br/>BUSINESS</b></div><nav>{nav.map(([name,Icon])=><button className={tab===name?"active":""} onClick={()=>setTab(name)} key={name}><Icon size={18}/>{name}</button>)}</nav><small>DEMO / MVP</small></aside><main><header><div><p>ОПЕРАЦИОННАЯ СИСТЕМА</p><h1>{tab}</h1></div><button className="refresh" onClick={load}><RefreshCw size={16}/> Обновить</button></header>{error&&<div className="error">{error}</div>}{tab==="Главная"||tab==="Заявки"? <><section className="stats"><article><span>Всего заявок</span><strong>{requests.length}</strong></article><article><span>Новые</span><strong>{requests.filter(x=>x.status==="NEW").length}</strong></article><article><span>Сумма заявок</span><strong>{requests.reduce((n,x)=>n+Number(x.total),0).toLocaleString("ru-RU")} ₽</strong></article></section><section className="panel"><div className="panelhead"><h2>Заявки</h2><button className="primary" onClick={()=>setShow(true)}><Plus size={16}/> Новая заявка</button></div>{busy?<p>Загрузка…</p>:requests.length===0?<p className="muted">Заявок пока нет. Создайте первую заявку.</p>:<div className="table">{requests.map(r=><div className="request" key={r.id}><b>#{r.number} · {r.clientName}</b><span>{priceLabels[r.priceType]||r.priceType}</span><strong>{Number(r.total).toLocaleString("ru-RU")} ₽</strong><em>{r.status}</em></div>)}</div>}</section></>:<section className="panel"><h2>{tab}</h2><p className="muted">Раздел подготовлен для следующего этапа подключения функций.</p></section>}
  {show&&<div className="overlay"><div className="modal"><div className="panelhead"><h2>Новая заявка</h2><button className="close" onClick={()=>setShow(false)}>×</button></div><label>Клиент<input value={client} onChange={e=>setClient(e.target.value)} placeholder="Имя клиента"/></label><label>Прайс<select value={price} onChange={e=>setPrice(e.target.value)}><option value="STANDARD">Стандартный прайс</option><option value="INCREASED">Повышенный прайс</option><option value="REDUCED">Пониженный прайс</option></select></label><label>Работы</label><div className="services">{services.map(s=><label className="service" key={s.id}><input type="checkbox" checked={selected.includes(s.id)} onChange={e=>setSelected(old=>e.target.checked?[...old,s.id]:old.filter(x=>x!==s.id))}/><span>{s.name}<small>{s.category}</small></span></label>)}</div><div className="total">Итого: {total.toLocaleString("ru-RU")} ₽</div><button className="primary full" onClick={create} disabled={!client.trim()||!selected.length}>Сохранить заявку</button></div></div>}</main></div>;
}
