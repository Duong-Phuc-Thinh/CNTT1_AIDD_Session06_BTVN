
import {createRoot} from 'react-dom/client';
import {useState, useEffect} from 'react';
import BookingForm from './BookingForm.jsx';
import './styles.css';

const options = {"primary": "#b3121b", "layout": "cards", "date": "dmy", "confirm": true};
const screens = {book:'Đặt phòng',rooms:'Phòng họp',mine:'Lịch của tôi'};
const formatDate = date => options.date === 'dmy' ? date.split('-').reverse().join('/') : date;
const range = b => b.start_time + '–' + b.end_time;

function App() {
  const [view,setView] = useState('book');
  const [rooms,setRooms] = useState([]);
  const [bookings,setBookings] = useState([]);
  const [room,setRoom] = useState('1');
  const [day,setDay] = useState('');
  const [notice,setNotice] = useState('');
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  useEffect(() => {
    let valid=true;
    Promise.all(['/api/rooms','/api/bookings'].map(async url=>{
      const r=await fetch(url);
      if(!r.ok)throw Error();
      return r.json();
    })).then(([available,slots])=>{
      if(!valid)return;
      setRooms(available);
      setBookings(slots);
      setDay(d=>d||slots[0]?.date||new Date().toISOString().slice(0,10));
    }).catch(()=>{if(valid)setNotice('Không tải được dữ liệu. Vui lòng thử lại.')})
      .finally(()=>{if(valid)setLoading(false)});
    return ()=>{valid=false};
  },[view]);
  function show(key){
    if(view!==key&&!busy){setNotice('');setLoading(true);setView(key)}
  }
  async function cancel(id) {
    if(busy || (options.confirm && !window.confirm('Bạn muốn hủy lịch này?')))return;
    setBusy(true);
    try {
      const res=await fetch('/api/bookings/'+id+'/cancel',{method:'POST'});
      if(!res.ok)throw Error();
      setBookings(list=>list.map(b=>b.id===id?{...b,cancelled:1}:b));
      setNotice('Đã hủy lịch');
    } catch {setNotice('Không thể hủy lịch. Vui lòng thử lại.')}
    finally {setBusy(false)}
  }
  const own=bookings.filter(b=>b.mine);
  return <>
    <header><strong>Đặt phòng họp</strong><nav>{Object.entries(screens).map(([id,title])=>
      <button key={id} aria-current={view===id?'page':undefined} onClick={()=>show(id)}>{title}</button>
    )}</nav></header>
    <main><h1>{screens[view]}</h1>
      {notice && <p role="status">{notice}</p>}
      {loading ? <p>Đang tải…</p> : <>
        {view==='book' && <BookingForm roomId={room} initialDate={day}/>}
        {view==='rooms' && <>
          <label className="day">Ngày {formatDate(day)}
            <input aria-label="Chọn ngày" type="date" value={day} onChange={e=>{if(e.target.value)setDay(e.target.value)}}/>
          </label>
          <section className={options.layout}>{rooms.map(r=>{
            const slots=bookings.filter(b=>b.room_id===r.id&&!b.cancelled&&b.date===day);
            return <article key={r.id}><h2>{r.name}</h2><span>Sức chứa: {r.capacity} người</span>
              <p>{slots.length?slots.map(range).join(', ')+' đã đặt':'Còn trống cả ngày'}</p>
              <button onClick={()=>{setRoom(String(r.id));show('book')}}>Đặt phòng này</button>
            </article>;
          })}</section></>}
        {view==='mine' && <section className={options.layout}>
          {!own.length&&<p>Bạn chưa có lịch đặt.</p>}
          {own.map(b=><article key={b.id}><h2>{b.title}</h2>{b.room}
            <p>{formatDate(b.date)} · {range(b)}</p>
            <small className={b.cancelled?'off':''}>{b.cancelled?'Đã hủy':'Đã đặt'}</small>
            {!b.cancelled&&<button disabled={busy} className="cancel" onClick={()=>cancel(b.id)}>Hủy lịch</button>}
          </article>)}
        </section>}
      </>}
    </main>
  </>;
}
createRoot(document.getElementById('root')).render(<App/>);
