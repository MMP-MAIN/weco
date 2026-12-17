// All inputs stay on this page. Only fixed, non-personal event labels are counted.
export const toPyeong = m => m * 0.3025
export const toMeters = p => p / 0.3025
export function budget(area, lines) {
  const total = lines.reduce((sum, cost) => sum + cost, 0)
  return {total, unit: total / area}
}
export function portion(price, weight, yieldPct, grams, extras, sale, target, costs) {
  const food = price * grams / (weight * yieldPct / 100) + extras
  return {food, rate: food / sale * 100, suggested: Math.ceil(food / target * 100 - 1e-8), balance: sale - food - costs}
}
const fmt = (n,digits=2) => n.toLocaleString('ko-KR',{maximumFractionDigits:digits})
const won = n => fmt(n,0)+'원'
function setup(box){
  const type=box.dataset.tool
  const find=selector=>box.querySelector(selector)
  const fields=[...box.querySelectorAll('.fields input,.fields select')]
  const result=find('[data-result]'), note=find('[data-note]'), status=find('[data-status]')
  const summary=find('[data-summary]'), copy=find('[data-copy]'), download=find('[data-download]')
  const track=action=>window.gtag?.('event','studio_tool_'+action,{tool_name:type})
  let used=false, csv=[]
  function update(){
    status.textContent='공유 시 입력값은 빠지고 도구 주소만 전달됩니다.'
    const bad=fields.find(f=>f.type==='number' && !f.checkValidity())
    fields.forEach(f=>f.setAttribute('aria-invalid',String(f===bad)))
    copy.disabled=!!bad
    if(download)download.disabled=!!bad
    if(bad){
      result.textContent='입력값 확인'
      note.textContent=bad.closest('label').querySelector('span').textContent+' 항목에 '+fmt(+bad.min,4)+'~'+fmt(+bad.max)+' 사이의 숫자를 입력해 주세요.'
      summary.value=''
      return
    }
    const values=fields.filter(f=>f.type==='number').map(f=>f.valueAsNumber)
    let lines=[]
    if(type==='area'){
      const [amount]=values, unit=find('select').value
      const meters=unit==='m'?amount:toMeters(amount)
      const py=unit==='m'?toPyeong(amount):amount
      result.textContent=unit==='m'?fmt(py,4)+'평':fmt(meters,4)+'㎡'
      note.textContent=unit==='m'?fmt(amount,4)+'㎡ × 0.3025':fmt(amount,4)+'평 ÷ 0.3025'
      lines=['면적 환산 결과',fmt(meters,4)+'㎡ ≈ '+fmt(py,4)+'평','견적 전에 전용면적과 실제 공사 면적이 같은지 확인해 주세요.']
    }else if(type==='estimate'){
      const [area,...linesIn]=values, {total,unit}=budget(area,linesIn)
      result.textContent=fmt(total)+'만원'
      note.textContent='공사 면적 '+fmt(area)+'㎡ 기준 · ㎡당 '+fmt(unit)+'만원 · 평당 약 '+fmt(total/toPyeong(area))+'만원'
      const entries=fields.slice(1).map((f,i)=>[f.closest('label').querySelector('span').textContent,linesIn[i]])
      lines=['인테리어 예산표 · 공사 면적 '+fmt(area)+'㎡',...entries.map(([key,n])=>key+' '+fmt(n)+'만원'),'합계 '+fmt(total)+'만원','포함 항목과 세금 기준을 같은 조건으로 확인해 주세요.']
      csv=[['공사 면적(㎡)',area],['항목','금액(만원)'],...entries,['합계',total],['㎡당(만원)',+unit.toFixed(2)]]
    }else if(type==='menu'){
      const {food,rate,suggested,balance}=portion(...values)
      result.textContent=fmt(rate)+'%'
      note.textContent='1인분 재료비 '+won(food)+' · 목표 원가율 '+fmt(values[6])+'% 기준 판매가 '+won(suggested)
      lines=['메뉴 원가 검토','1인분 재료비 '+won(food),'판매가 '+won(values[5])+' 기준 원가율 '+fmt(rate)+'%','목표 원가율 '+fmt(values[6])+'% 기준 판매가 '+won(suggested),'현재 판매가에서 재료비와 기타 변동비를 뺀 금액 '+won(balance)+' (고정비 차감 전)']
    }else{
      const [where,goal,time]=box.querySelectorAll('select')
      const tasks=fields.filter(f=>f.checked).map(f=>f.value)
      result.textContent=tasks.length+'개 항목'
      note.textContent=tasks.length?tasks.join(' · '):'필요한 작업을 한 가지 이상 골라 주세요.'
      copy.disabled=!tasks.length
      lines=tasks.length?['브랜드 디자인 견적 요청',where.value+'입니다. '+goal.value+'을 목표로 합니다.','의뢰 범위는 '+tasks.join(', ')+'입니다.','희망 일정은 '+time.value+'입니다.','시안과 수정 횟수, 편집 원본과 사용 범위, 제작비를 구분해 항목별 비용과 일정을 알려 주세요.']:[]
    }
    summary.value=lines.join('\n')
  }
  function changed(){
    update()
    if(!used&&!copy.disabled){used=true;track('use')}
  }
  box.addEventListener('input',changed)
  box.querySelectorAll('[data-preset]').forEach(button=>button.onclick=()=>{
    const [unit,value]=button.dataset.preset.split(':')
    find('select').value=unit
    find('input').value=value
    changed()
  })
  find('[data-reset]').onclick=()=>{
    for(const f of fields){
      if(f.tagName==='SELECT')f.selectedIndex=0
      else if(f.type==='checkbox')f.checked=f.defaultChecked
      else f.value=f.defaultValue
    }
    update()
  }
  async function copyText(value,control,success){
    try { await navigator.clipboard.writeText(value); status.textContent=success }
    catch {control.focus();control.select();status.textContent='선택한 내용을 복사해 주세요.'}
  }
  copy.onclick=()=>{track('copy');copyText(summary.value,summary,'결과를 복사했어요. 상담 내용에 붙여 넣어 주세요.')}
  find('[data-share]').onclick=async()=>{
    const url=document.querySelector('link[rel=canonical]').href
    track('share')
    if(navigator.share){
      try{await navigator.share({title:document.title,url});return}
      catch(e){if(e.name==='AbortError')return}
    }
    const link=find('[data-url]')
    link.value=url
    link.hidden=false
    await copyText(url,link,'입력값 없이 페이지 주소만 복사했어요.')
    if(document.activeElement!==link)link.hidden=true
  }
  if(download)download.onclick=()=>{
    const file=new Blob(['\ufeff'+csv.map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(file);link.download='위코_인테리어_예산표.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),15000)
    track('download')
  }
  update()
  box.hidden=false
}
if(typeof document!=='undefined')document.querySelectorAll('[data-tool]').forEach(setup)
