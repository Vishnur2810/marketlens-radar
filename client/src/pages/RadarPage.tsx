import {useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {Sweep} from "./Sweep"
import {Play,Pause,ArrowLeft,ArrowRight,ArrowUpRight,Plus,Crosshair,NotebookPen} from 'lucide-react'
import {api} from '../api/client'
import {Competitor,CategoriesSummary} from '../types'
import {CompetitorFormModal} from '../components/CompetitorFormModal'
import {plot} from './plot'

export function RadarPage(){
 const [categories,setCategories]=useState<CategoriesSummary>(),[rows,setRows]=useState<Competitor[]>([]),[profile,setProfile]=useState<Competitor>(),[service,filter]=useState(''),[page,setPage]=useState(1),[pages,setPages]=useState(1),[selected,select]=useState(0),[open,show]=useState(false),[version,reload]=useState(0),[error,fail]=useState(''),[loading,load]=useState(true)
 const [paused,setPaused]=useState(()=>localStorage.getItem('radar-paused')==='yes')
 const [selection,setSelection]=useState(0)
 function choose(index:number){select(index);setSelection(n=>n+1)}
 const canvas=useRef<HTMLCanvasElement>(null)
 const current=rows[selected]||rows[0],angle=-45+selected*360/Math.max(rows.length,1)
 useEffect(()=>{let active=true;load(true);fail('')
 Promise.all([api.getCategoriesSummary(),api.listCompetitors({page,limit:6,serviceCategoryId:service||undefined})]).then(([cats,res])=>{if(active){setCategories(cats);setRows(res.data);setPages(res.pagination.totalPages);select(0)}}).catch(e=>active&&fail(e.message)).finally(()=>active&&load(false))
 return()=>{active=false}},[page,service,version])
 useEffect(()=>{let active=true;if(current)api.getCompetitor(current.id).then(c=>active&&setProfile(c)).catch(e=>active&&fail(e.message));return()=>{active=false}},[current])
 useEffect(()=>{if(canvas.current)plot(canvas.current)},[loading])
 const count=categories?.serviceCategories.length||1
 const ratio=(c:Competitor)=>c.services.length/count
 const note=profile?.id===current?.id?profile?.researchNotes?.[0]:null
 const step=(n:number)=>choose((selected+n+rows.length)%rows.length)
 return <><div className="prototype"><main>
 <div className="flex heading"><h1>Competitor radar<span>.</span></h1>
 <select aria-label="Filter services" value={service} className="end" onChange={e=>{filter(e.target.value);setPage(1)}}><option value="">All services</option>{categories?.serviceCategories.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>
 <button className="primary" disabled={!categories} onClick={()=>show(true)}><Plus/>Add company</button></div>
 {error&&<p role="alert">{error} <button onClick={()=>reload(version+1)}>Retry</button></p>}
 {loading?<p className="py-12">Loading competitor data…</p>:!current?<p className="py-12">No companies match this view. Try all services or add a company.</p>:<section className="stage">
 <div className="map"><span className="corner over">{rows.length} companies</span>
 <div id="disc"><canvas ref={canvas} aria-hidden="true"/><Sweep angle={angle} paused={paused} selection={selection}/><div className="core"/>
 {rows.map((c,i)=>{const a=(-45+i*360/rows.length)*Math.PI/180,r=38-19*ratio(c)
 return <button key={c.id} className={'pin '+(i===selected?'selected':'')} style={{left:50+r*Math.cos(a)+'%',top:50+r*Math.sin(a)+'%'}} onClick={()=>choose(i)} aria-pressed={selected===i}><span className="dot">{c.name[0]}</span><b>{c.name}</b></button>})}</div>
 <button className="motion-toggle" aria-label={paused?'Resume radar':'Pause radar'} title={paused?'Resume radar':'Pause radar'} onClick={()=>{localStorage.setItem('radar-paused',paused?'no':'yes');setPaused(!paused)}}>{paused?<Play/>:<Pause/>}</button>
 <div className="hint"><Crosshair/>Closer to center = more services in common</div></div>
 <aside><div className="over flex">Company profile<button className="end" aria-label="Previous company" onClick={()=>step(-1)}><ArrowLeft/></button><button aria-label="Next company" onClick={()=>step(1)}><ArrowRight/></button></div>
 <div className="flex mt-6 mb-4"><span className="dot big">{current.name[0]}</span><div><h2><Link to={'/competitors/'+current.id}>{current.name}</Link></h2><a target="_blank" rel="noreferrer" href={current.websiteUrl}>{current.websiteUrl.split('/')[2]} <ArrowUpRight/></a></div></div>
 <p>{current.description}</p><hr/><div className="flex">Service overlap<b className="end accent">{Math.round(ratio(current)*100)}%</b></div>
 <div key={current.id} className="meter">{Array.from({length:25},(_,i)=><i key={i} style={{animationDelay:i*9+"ms"}} className={i<Math.round(ratio(current)*25)?'fill':''}/>)}</div>
 <p>{current.services.length} of {categories?.serviceCategories.length} workspace services</p><br/>
 <div className="tags">{current.services.map(s=><span key={s.serviceCategoryId}>{s.serviceCategory.name}</span>)}</div>
 <hr/><h3><NotebookPen/> Latest research</h3><p>{note?.findings||'No research note selected.'}</p>
 <div className="actions"><Link className="chip" to={'/research?competitorId='+current.id}>Notebook</Link><Link className="primary" to={'/compare?ids='+current.id}>Compare <ArrowUpRight/></Link></div></aside>
 </section>}
 <footer className="flex">{rows.some(c=>c.isSampleData)&&'Includes sample data'}<Link className="end" to="/dashboard">Analytics ↗</Link>{pages>1&&<><button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>{page} / {pages}<button disabled={page>=pages} onClick={()=>setPage(page+1)}>Next</button></>}</footer>
 </main></div>
 {categories&&<CompetitorFormModal open={open} editing={null} categories={categories} onClose={()=>show(false)} onSaved={()=>{filter('');setPage(1);reload(version+1)}}/>}</>
}
