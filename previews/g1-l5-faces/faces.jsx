import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';

const goal = 6;
const starters = 2;
const tones = ['#efb184', '#c68a69', '#f3bf98', '#d89970', '#eab18c', '#c88e72'];

function Face({index}) {
  return <svg className="face" viewBox="0 0 88 88" aria-hidden="true">
    <ellipse cx="44" cy="80" rx="25" ry="3" fill="#dfcec0"/>
    <path d="M19 78q4-18 25-18t25 18" fill={index % 2 ? '#568e9c' : '#c96d47'}/>
    <g stroke="#61463c" strokeWidth="1.8" strokeLinejoin="round">
      <ellipse cx="17" cy="44" rx="5" ry="7" fill={tones[index]}/><ellipse cx="71" cy="44" rx="5" ry="7" fill={tones[index]}/>
      <path d="M17 37q0-28 27-28t27 28v9q-2 24-27 26Q19 70 17 46Z" fill={tones[index]}/>
      <path d={index % 2 ? 'M16 40Q8 24 20 20Q17 8 32 11Q36 1 47 8Q59 1 66 14Q81 16 72 39L64 29Q49 34 37 22Q29 34 20 32Z' : 'M16 39Q9 23 22 17L18 12L30 13Q44 1 59 9L57 5Q76 13 72 37L65 29L61 21Q47 33 39 31L43 23Q32 33 22 31Z'} fill="#513b39"/>
    </g>
    <g fill="#493938"><ellipse cx="32" cy="43" rx="2.6" ry="3.6"/><ellipse cx="56" cy="43" rx="2.6" ry="3.6"/></g>
    <g fill="#d37f74" opacity=".65"><ellipse cx="25" cy="51" rx="5" ry="2.7"/><ellipse cx="63" cy="51" rx="5" ry="2.7"/></g>
    <path d="M36 55Q44 64 52 55" fill="none" stroke="#894d45" strokeWidth="2.3" strokeLinecap="round"/>
  </svg>;
}

function Exercise() {
  const [added,setAdded] = useState([]);
  const [errors,setErrors] = useState(0);
  const [helper,setHelper] = useState(false);
  const [done,setDone] = useState(false);
  const [message,setMessage] = useState('');
  const count = starters + added.length;
  const showHelp = helper || errors > 0;
  function change(index) {
    setAdded(previous => previous.includes(index) ? previous.filter(x => x !== index) : [...previous,index]);
    setMessage('');
  }
  function verify() {
    if (count === goal) {
      setDone(true);
      setMessage('أحسنت! بدأتَ بوجهين وأضفتَ أربعة. صار المجموع 6.');
    } else {
      setErrors(n => n + 1);
      setMessage('عدّ الوجوه المرسومة. هل وصلتَ إلى ستّة؟');
    }
  }
  function restart() {
    setAdded([]); setErrors(0); setHelper(false); setDone(false); setMessage('');
  }
  return <article>
    <header><span>رياضيات · الصف الأول</span><span>الدرس الخامس</span></header>
    <h1>أكمل رسم الوجوه</h1>
    <p className="question">أكمل الرسم ليصبح عدد الوجوه <bdi>6</bdi>.</p>
    <section className="paper" aria-label="لوحة الوجوه">
      <div className="grid">{Array.from({length:goal},(_,i) => {
        const fixed = i < starters;
        const filled = fixed || added.includes(i);
        const content = <>{filled ? <Face index={i}/> : <span aria-hidden="true">＋</span>}{showHelp && filled && <small>{fixed ? i+1 : starters+added.indexOf(i)+1}</small>}</>;
        return fixed || done ? <div key={i} className="slot filled" role="img" aria-label={'وجه في الخانة '+(i+1)}>{content}</div> :
          <button key={i} className={'slot '+(filled?'filled':'empty')} onClick={()=>change(i)} aria-label={(filled?'إزالة وجه من الخانة ':'رسم وجه في الخانة ')+(i+1)}>{content}</button>;
      })}</div>
      <p>{done ? 'اكتملت لوحة الوجوه.' : 'المس خانة فارغة لترسم وجهًا.'}</p>
    </section>
    <div className="tools">{!done && <><button onClick={()=>setHelper(v=>!v)} disabled={errors>0} aria-pressed={showHelp}>أعدّ الوجوه</button><button disabled={!added.length} onClick={()=>change(added[added.length-1])}>تراجع</button></>}</div>
    <div role="status" className="message">{message}</div>
    {errors>=2 && !done && <fieldset><legend>كم وجهًا ترى الآن؟</legend>{[count-1,count,count+1].map(n=><button key={n} onClick={()=>setMessage(n===count?'صحيح. أكمل الرسم حتى تصل إلى ستّة.':'انظر إلى علامات العدّ وجرّب ثانية.')}>{n}</button>)}</fieldset>}
    <button className="primary" onClick={done?restart:verify}>{done?'أجرّب من جديد':'تحقّق'}</button>
  </article>;
}

createRoot(document.getElementById('root')).render(<Exercise/>);
