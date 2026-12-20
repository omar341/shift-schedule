/* ---- shared.js — الكود المشترك بين صفحة الجدول (index.html) وصفحة الطلبات (request.html).
   أسماء الورديات والموظفين وقواعد الدورة هنا مرة واحدة: أي تعديل هنا بيظهر في الصفحتين. */

var SUPA_URL = 'https://dqjqlhwjrhqimaluildp.supabase.co';
var SUPA_KEY = 'sb_publishable_0-tjeOL0f_krqg3l6GzqFQ_HXAOhnvN';

function sHeaders(extra){
  var h = {'apikey':SUPA_KEY, 'Authorization':'Bearer ' + SUPA_KEY};
  if(extra){ for(var k in extra){ h[k] = extra[k]; } }
  return h;
}

// Wed 14 Oct 2026: وردية عمر on day shift, وردية أشرف on night shift.
// Each group follows the same 4-day cycle (day, night, off, off), staggered by one day.
var ANCHOR = Date.UTC(2026, 9, 14);
var DAY = 86400000;
var GROUPS = [
  {name:'عمر',   off:0, dot:'#e8b923', officer:'حسن', members:['عمر','ميلاد','حسام','فوزي','عبدالحميد','سليم','ريان']},
  {name:'أشرف',  off:3, dot:'#3b82f6', officer:'حازم', members:['أشرف','عبدالمنعم','يوسف','شرارة','عبدالرحمن عصام','عبدالله']},
  {name:'كريم',  off:1, dot:'#22a559', officer:'أيمن جابر', members:['كريم','كيرولس','فادي','فارس','مازن']},
  {name:'هاني',  off:2, dot:'#8b5cf6', officer:'فؤاد', members:['هاني','جميل','أدهم','جيوشي','مراد','كيرولس عاطف']}
];
var STATES = [
  {key:'day',   label:'شيفت نهار', hours:'من 8 الصبح لـ 8 بليل',          note:'وبكرة شيفت ليل'},
  {key:'night', label:'شيفت ليل',  hours:'من 8 بليل لـ 8 الصبح تاني يوم', note:'وبعد الشيفت يومين إجازة'},
  {key:'off',   label:'إجازة',     hours:'شيفت الليل بيخلص 8 الصبح',      note:'وبعدها إجازة، وبكرة إجازة كمان'},
  {key:'off',   label:'إجازة',     hours:'إجازة كاملة',                    note:'وبكرة شيفت نهار'}
];
var PEOPLE = [];
GROUPS.forEach(function(g){ g.members.forEach(function(n){ PEOPLE.push({name:n, g:g}); }); });

// مدير العمليات المتواجد: ثروت وأحمد علاء، يوم ويوم. السبت 19 ديسمبر 2026 = ثروت.
var OPS = ['ثروت', 'أحمد علاء'];
var OPS_ANCHOR = Date.UTC(2026, 11, 19);
var OPS_HOURS = 'من 2 العصر لـ 12 بالليل';
function opsFor(t){ var n = Math.round((t - OPS_ANCHOR) / DAY); return OPS[((n % 2) + 2) % 2]; }

// الأيام الرسمية المستثناة من حساب أيام الإجازة (لو الحكومة غيّرت ميعاد أي يوم، عدّله هنا).
var DEF_HOL = ['2026-01-07','2026-01-29','2026-03-19','2026-03-20','2026-03-22','2026-03-23','2026-04-12','2026-04-13','2026-04-25','2026-05-01','2026-05-26','2026-05-27','2026-05-28','2026-06-18','2026-07-02','2026-07-23','2026-08-27','2026-10-08',
  '2027-01-07','2027-01-28','2027-03-09','2027-03-10','2027-03-11','2027-04-25','2027-05-01','2027-05-02','2027-05-03','2027-05-15','2027-05-16','2027-05-17','2027-05-18','2027-05-19','2027-06-06','2027-07-01','2027-07-23','2027-10-07'];

var fullFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
var monthFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {month:'long', year:'numeric', timeZone:'UTC'});
var dayFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {day:'numeric', month:'long', timeZone:'UTC'});

function parse(v){ var p = v.split('-').map(Number); return Date.UTC(p[0], p[1]-1, p[2]); }
function toISO(t){ return new Date(t).toISOString().slice(0,10); }
function idxFor(off, t){ var n = Math.round((t - ANCHOR) / DAY); return (((n - off) % 4) + 4) % 4; }
function byName(n){ return PEOPLE.filter(function(p){ return p.name === n; })[0]; }
function shiftKind(name, d){ var p = byName(name); return p ? idxFor(p.g.off, parse(d)) : 3; }
function kindLabel(k){ return k === 0 ? 'نهار' : k === 1 ? 'ليل' : 'راحة'; }
function dateLabel(d){ return d ? dayFmt.format(parse(d)) : ''; }
function countDaysBetween(a, b, hols){
  if(!a || !b || b < a) return 0;
  var hs = {}, n = 0, t, e = parse(b);
  (hols || []).forEach(function(d){ hs[d] = 1; });
  for(t = parse(a); t <= e; t += DAY){
    var w = new Date(t).getUTCDay();
    if(w === 5 || w === 6 || hs[toISO(t)]) continue;
    n++;
  }
  return n;
}
