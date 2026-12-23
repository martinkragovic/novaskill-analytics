import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  Minus,
  Plus,
  Menu,
  X,
  Copy,
  Check,
  RotateCcw,
  Clock3,
  MessagesSquare,
  PhoneCall,
  Users,
  Headphones,
  Activity,
  ChevronDown,
  Sunset,
} from "lucide-react";
import { motion, animate, useReducedMotion, MotionConfig } from "motion/react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./styles.css";
import logo from "../nova.svg";
import {
  months,
  contacts,
  hot,
  funnel,
  scenario,
  minimum,
  staff,
  reserveStaff,
} from "./data";
const sections = ["overview", "trend", "team", "funnel", "calc", "result"];
const fmt = (x: number) =>
  x.toLocaleString("ru-RU", { maximumFractionDigits: 1 });
function NumberRoll({ n }: { n: number }) {
  const ref = useRef<HTMLSpanElement>(null),
    prev = useRef(0),
    reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const animation = animate(prev.current, n, {
      duration: 0.4,
      ease: "easeOut",
      onUpdate(v) {
        prev.current = v;
        if (ref.current) ref.current.textContent = fmt(Math.round(v));
      },
    });
    return () => animation.stop();
  }, [n, reduced]);
  return <span ref={ref}>{fmt(n)}</span>;
}
function Switch({
  items,
  value,
  set,
  name,
}: {
  items: string[];
  value: number;
  set: (i: number) => void;
  name: string;
}) {
  return (
    <div role="group" aria-label={name} className="switch">
      <i
        style={{
          width: 100 / items.length + "%",
          transform: "translateX(" + value * 100 + "%)",
        }}
      />
      {items.map((s, i) => (
        <button key={s} aria-pressed={i === value} onClick={() => set(i)}>
          {s}
        </button>
      ))}
    </div>
  );
}
function Wave() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cleanup: (() => void) | undefined,
      alive = true;
    import("./wave")
      .then(({ mount }) => {
        if (alive && ref.current) cleanup = mount(ref.current);
      })
      .catch(() => {});
    return () => {
      alive = false;
      cleanup?.();
    };
  }, []);
  return (
    <div className="wave" ref={ref} aria-hidden>
      {Array.from({ length: 23 }, (_, i) => (
        <i
          key={i}
          style={{
            left: 4 + i * 4 + "%",
            height: 12 + 67 * (i / 22) ** 2 + 5 * Math.sin(i / 2) + "%",
            transform: "skewX(" + (i - 17) + "deg)",
          }}
        />
      ))}
    </div>
  );
}
function Header({ show }: { show: () => void }) {
  const [open, toggle] = useState(false),
    [active, mark] = useState(0);
  useEffect(() => {
    function scroll() {
      document
        .querySelector("header")
        ?.classList.toggle("compact", window.scrollY > 100);
      mark(
        sections.reduce(
          (a, id, i) =>
            document.getElementById(id)!.getBoundingClientRect().top <= 150
              ? i
              : a,
          0,
        ),
      );
    }
    scroll();
    addEventListener("scroll", scroll);
    return () => removeEventListener("scroll", scroll);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <div className="wrap bar">
        <a className="brand" href="#overview" onClick={() => toggle(false)}>
          <img alt="" src={logo} />
          NovaSkill
        </a>
        <nav className={open ? "open" : ""}>
          {["Обзор", "Динамика", "Команда", "Воронка", "Расчёт штата"].map(
            (s, i) => (
              <a
                key={s}
                href={"#" + sections[i]}
                aria-current={active === i ? "location" : undefined}
                onClick={() => toggle(false)}
              >
                {s}
              </a>
            ),
          )}
        </nav>
        <button
          className="primary"
          onClick={() => {
            toggle(false);
            show();
          }}
        >
          <span>Показать рекомендацию</span>
          <b>Решение</b>
          <ArrowUpRight />
        </button>
        <button
          className="menu"
          aria-label="Меню"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
function Overview({
  month: m,
  set,
}: {
  month: number;
  set: (i: number) => void;
}) {
  const [focus, hover] = useState<number | null>(null);
  const vals = [contacts, hot];
  const [series, change] = useState(0);
  const data = vals[series];
  const points = data.map((n, i) => [
    9 + i * 41,
    86 - ((n - data[0]) / (data[2] - data[0])) * 69,
  ]);
  const path = points.map((p) => p.join(",")).join(" ");
  return (
    <>
      <section id="overview">
        <div className="hero">
          <Wave />
          <div className="intro">
            <small>
              Отдел продаж <em>/</em> Июнь — август 2026
            </small>
            <h1>
              {["Стоит ли создавать", "собственный отдел", "продаж?"].map(
                (s, i) => (
                  <motion.span
                    key={s}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, duration: 0.48 }}
                  >
                    {s}
                  </motion.span>
                ),
              )}
            </h1>
            <a href="#result">
              <ArrowRight />
              Начать с пилота в вечерние часы
            </a>
          </div>
        </div>
        <div className="panel metrics">
          {[
            "Контактов в день",
            "Горячих заявок",
            "Первое касание",
            "Вечерний поток",
          ].map((s, i) => (
            <div key={s}>
              <label>{s}</label>
              <strong>
                {i < 2 ? (
                  <>
                    <NumberRoll n={vals[i][m]} />
                    {m > 0 && (
                      <b>↗{fmt((vals[i][m] / vals[i][0] - 1) * 100)}%</b>
                    )}
                  </>
                ) : i === 2 ? (
                  "8 ч 40 мин"
                ) : (
                  "64%"
                )}
              </strong>
              <p>
                {i < 2
                  ? months[m] + (m ? " · к июню" : " · база сравнения")
                  : i === 2
                    ? "Медиана за период"
                    : "С 18:30 до 22:30"}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section className="panel trend" id="trend">
        <div className="row">
          <h2>Динамика обращений</h2>
          <Switch name="Месяц" items={months} value={m} set={set} />
        </div>
        <div className="legends">
          {["Тёплые контакты", "Горячие заявки"].map((s, i) => (
            <button
              key={s}
              aria-pressed={series === i}
              onClick={() => change(i)}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="chart" onMouseLeave={() => hover(null)}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id="area" x2="0" y2="1">
                <stop stopColor="#2455ff" stopOpacity=".33" />
                <stop offset="1" stopColor="#3665ff" stopOpacity=".03" />
              </linearGradient>
            </defs>
            <motion.polygon
              key={"fill" + series}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.75 }}
              points={"9,100 " + path + " 91,100"}
              fill="url(#area)"
            />
            <motion.polyline
              key={series}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.72 }}
              points={path}
              vectorEffect="non-scaling-stroke"
              fill="none"
              stroke="#1545ff"
              strokeWidth="3"
            />
          </svg>
          {points.map(([x, y], i) => (
            <button
              key={i}
              aria-pressed={i === m}
              onMouseEnter={() => hover(i)}
              onBlur={() => hover(null)}
              onFocus={() => hover(i)}
              onClick={() => {
                set(i);
                hover(i);
              }}
              style={{ left: x + "%" }}
            >
              <b style={{ top: y + "%" }}>{data[i]}</b>
              <span>{months[i]}</span>
            </button>
          ))}
          {focus !== null && (
            <div
              className="tip"
              style={{
                left: focus * 50 + "%",
                transform: "translateX(-" + focus * 50 + "%)",
                top: focus === 2 ? "52%" : "0",
              }}
            >
              {months[focus]} · за день
              <br />
              {contacts[focus]} контактов · {hot[focus]} горячих
            </div>
          )}
        </div>
        <p className="ratio">
          {months[m]} · На одну горячую заявку в среднем{" "}
          {fmt(contacts[m] / hot[m])} тёплого контакта.
        </p>
        <div className="peaks">
          <strong>Дни запуска</strong>
          <span>
            <b>420</b> контактов в среднем
          </span>
          <span>
            <b>690</b> на пике
          </span>
          <span>
            <b>86</b> горячих заявок на пике
          </span>
        </div>
      </section>
    </>
  );
}
function Team() {
  return (
    <section id="team" className="block">
      <small>Скорость обработки</small>
      <h2>Основной поток приходит вечером</h2>
      <div className="pair">
        <div className="panel">
          <h3>
            <Clock3 />
            Скорость первого ответа
          </h3>
          {[6, 34].map((n, i) => (
            <div className="speed" key={n}>
              <div className="row">
                {i ? "За 3 рабочих часа" : "За 15 минут"}
                <b>{n}%</b>
              </div>
              <div className="track">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: n + "%" }}
                  viewport={{ once: true }}
                />
              </div>
            </div>
          ))}
          <p>
            На 65% входящих сообщений сначала отвечает только автоматика.
            Менеджер подключается позже или не подключается.
          </p>
        </div>
        <div className="panel evening">
          <div className="ring">
            <svg viewBox="0 0 100 100">
              <motion.circle
                cx="50"
                cy="50"
                r="44"
                strokeWidth="10"
                stroke="#103eff"
                fill="none"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 0.64 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              />
            </svg>
            64%
          </div>
          <div>
            <h3>
              <Sunset />
              18:30 — 22:30
            </h3>
            <p>
              Почти две трети контактов за четыре часа. Отдел работает
              ежедневно, а пик запуска обычно длится два дня.
            </p>
          </div>
        </div>
      </div>
      <h3>Команда подрядчика</h3>
      <div className="resources">
        {[Users, Headphones, PhoneCall, MessagesSquare, Clock3, Activity].map(
          (Icon, i) => (
            <div key={i}>
              <Icon />
              <b>{["12", "9,2", "96", "118", "128 мин", "6,2 ч"][i]}</b>
              {
                [
                  "В штате",
                  "В среднем в смене",
                  "Попыток звонка",
                  "Сообщений",
                  "На линии с гудками",
                  "Активности",
                ][i]
              }
            </div>
          ),
        )}
      </div>
      <p>
        Звонки, сообщения, телефония и активность указаны на одного менеджера в
        день.
      </p>
    </section>
  );
}
function Funnel() {
  const [mode, set] = useState(2);
  return (
    <section id="funnel" className="panel">
      <div className="row">
        <h2>Воронка продаж</h2>
        <Switch
          items={["Тёплые", "Горячие", "Сравнить"]}
          name="Воронка"
          value={mode}
          set={set}
        />
      </div>
      <div className="funnelGrid">
        <div>
          <p>Из 100 обращений каждой категории</p>
          {[
            "Начали диалог",
            "Оформили заказ или внесли деньги",
            "Оплатили полностью за 14 дней",
          ].map((s, i) => (
            <div className="step" key={s}>
              {s}
              {funnel.map((arr, j) =>
                mode === j || mode === 2 ? (
                  <div key={j} className="lane">
                    <div className="track">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: arr[i] + "%" }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55 }}
                      />
                    </div>
                    <b>{arr[i]}</b>
                    <span>−{(i ? arr[i - 1] : 100) - arr[i]}</span>
                  </div>
                ) : null,
              )}
            </div>
          ))}
          <p>Справа показано, сколько человек выбыло с предыдущего этапа.</p>
        </div>
        <aside>
          <div className="key">
            <span>Тёплые</span>
            <span>Горячие</span>
          </div>
          <strong>{["7%", "43%", "×6,14"][mode]}</strong>
          {
            [
              "тёплых контактов полностью оплачивают курс. Больше всего потерь между диалогом и заказом.",
              "горячих заявок доходят до оплаты. Дайте им приоритет в вечерней очереди.",
              "отношение конверсий горячих заявок и тёплых контактов. Из 100 до оплаты доходят 43 против 7.",
            ][mode]
          }
        </aside>
      </div>
    </section>
  );
}
function Gauge({ load, status }: { load: number; status: string }) {
  const color = load > 100 ? "#ff8b79" : load >= 90 ? "#a2baff" : "#57e5b6";
  return (
    <div className="gauge" style={{ color }}>
      <svg viewBox="0 0 320 198" aria-hidden>
        {Array.from({ length: 80 }, (_, i) => (
          <path
            key={i}
            d="M160 4 V33"
            strokeWidth="3.6"
            transform={"rotate(" + ((i * 210) / 79 - 105) + " 160 160)"}
            stroke={i < load * 0.8 ? "currentColor" : "#293763"}
            style={{ transition: "stroke .22s " + i * 2 + "ms" }}
          />
        ))}
      </svg>
      <div>
        <strong>
          <NumberRoll n={Math.round(load)} />%
        </strong>
        Загрузка команды<b>{status}</b>
      </div>
    </div>
  );
}
function App() {
  const [month, setMonth] = useState(2),
    [shift, setShift] = useState(minimum),
    [days, setDays] = useState(5),
    [reserve, setReserve] = useState(20);
  const [copy, setCopy] = useState("Скопировать вывод");
  const dialog = useRef<HTMLDialogElement>(null);
  const { load, time, base, total, status, delta } = scenario(
    shift,
    days,
    reserve,
  );
  const required = staff(minimum, days),
    recommended = reserveStaff(required, reserve);
  const graph = days + "/" + (7 - days);
  const conclusion =
    "Начните с пилота собственного отдела в вечерние часы. За два месяца поток контактов вырос на 91,3%, а медиана первого касания составляет 8 ч 40 мин. При текущей нагрузке нужно минимум 7 менеджеров в смене, то есть " +
    required +
    " в штате при графике " +
    graph +
    " или " +
    recommended +
    " с резервом " +
    reserve +
    "%. Сохраните подрядчика на время запусков и сравните скорость ответа, конверсию и стоимость продажи до полного перехода.";
  const selected =
    shift +
    " в смене · " +
    base +
    " в штате · " +
    total +
    " с резервом. " +
    status +
    " при загрузке " +
    fmt(load) +
    "%.";
  const show = () => {
    setCopy("Скопировать вывод");
    dialog.current?.showModal();
  };
  return (
    <MotionConfig reducedMotion="user">
      <Header show={show} />
      <main>
        <div className="wrap">
          <Overview month={month} set={setMonth} />
          <Team />
          <Funnel />
        </div>
        <section id="calc">
          <div className="wrap">
            <h2>Сколько менеджеров нужно?</h2>
            <div className="calculator">
              <div className="settings">
                <label htmlFor="range">Менеджеров в смене</label>
                <div className="row">
                  <button
                    aria-label="Уменьшить"
                    disabled={shift === 3}
                    onClick={() => setShift(shift - 1)}
                  >
                    <Minus />
                  </button>
                  <strong>{shift}</strong>
                  <button
                    aria-label="Увеличить"
                    disabled={shift === 15}
                    onClick={() => setShift(shift + 1)}
                  >
                    <Plus />
                  </button>
                </div>
                <input
                  id="range"
                  type="range"
                  value={shift}
                  min="3"
                  max="15"
                  onChange={(e) => setShift(+e.target.value)}
                  style={{
                    background:
                      "linear-gradient(90deg,#194cff " +
                      ((shift - 3) / 12) * 100 +
                      "%,#7281a5 0)",
                  }}
                />
                <div className="options">
                  <div>
                    График
                    <Switch
                      name="График"
                      value={days - 5}
                      set={(i) => setDays(5 + i)}
                      items={["5/2", "6/1"]}
                    />
                  </div>
                  <div>
                    Резерв
                    <Switch
                      name="Резерв"
                      value={reserve / 10 - 1}
                      set={(i) => setReserve((i + 1) * 10)}
                      items={["10%", "20%", "30%"]}
                    />
                  </div>
                </div>
              </div>
              <div className="instrument">
                <Gauge load={load} status={status} />
                <p aria-live="polite">
                  {time} на человека ·{" "}
                  {delta < 0
                    ? "не хватает " + -delta + " ч"
                    : "в запасе " + delta + " ч"}
                </p>
              </div>
            </div>
            <div className="totals">
              {[shift, base, total].map((n, i) => (
                <div key={i}>
                  <strong>
                    <NumberRoll n={n} />
                  </strong>
                  {["в смене", "в штате", "с резервом"][i]}
                </div>
              ))}
            </div>
            <div className="row summary">
              <div>
                Минимум для текущего потока при {graph} — {minimum} в смене,{" "}
                {required} в штате, {recommended} с резервом {reserve}%.
              </div>
              <button
                onClick={() => {
                  setShift(7);
                  setDays(5);
                  setReserve(20);
                }}
              >
                <RotateCcw size={17} />
                Сбросить
              </button>
            </div>
            <details>
              <summary>
                Как устроен расчёт
                <ChevronDown />
              </summary>
              <p>
                Текущий поток требует 48 полезных часов ежедневно. Один менеджер
                даёт 7 часов. Делим 48 на 7 и округляем вверх до 7 человек в
                смене. Месяц в графике не меняет эту оценку.
              </p>
              <p>
                Выбранная смена даёт {shift * 7} ч. Загрузка равна 48 /{" "}
                {shift * 7} × 100% = {fmt(load)}%. Свыше 100% — дефицит, от 90%
                до 100% — баланс, ниже 90% — резерв. Границу 90% приняли для
                модели.
              </p>
              <p>
                Штат для ежедневного покрытия — {shift} × 7 / {days}, с
                округлением вверх до {base}. Добавляем {reserve}% на отпуска,
                болезни и пики, снова округляем вверх. Процент резерва —
                допущение. Для семи человек ежедневно нужно 10 сотрудников при
                5/2 или 9 при 6/1.
              </p>
              <p>
                В дни запуска поток в среднем в 2,4 раза выше августовского.
                Данных о трудоёмкости таких дней нет, поэтому резерв не
                гарантирует покрытия пиков.
              </p>
            </details>
          </div>
        </section>
        <section className="wrap block" id="result">
          <small>Решение</small>
          <h2>Переходить поэтапно</h2>
          <p>
            У подрядчика в смене в среднем 9,2 менеджера при расчётном минимуме
            7. Сначала стоит проверить, хватает ли людей именно вечером.
          </p>
          <div className="steps">
            {[
              [
                "Запустить пилот",
                "Поручить своей команде горячие заявки с 18:30 до 22:30.",
              ],
              [
                "Сравнить результаты",
                "Сопоставить долю ответов за 15 минут, оплаты за 14 дней и стоимость продажи.",
              ],
              [
                "Расширить команду",
                "При улучшении результатов перейти на свой штат. Сохранить помощь подрядчика на запусках.",
              ],
            ].map(([title, s], i) => (
              <article key={i}>
                <small>0{i + 1}</small>
                <h3>{title}</h3>
                <p>{s}</p>
              </article>
            ))}
          </div>
          <button className="primary" onClick={show}>
            Показать рекомендацию
            <ArrowUpRight />
          </button>
        </section>
      </main>
      <footer className="wrap row">
        <p>
          NovaSkill · Учебные данные CRM, телефонии и платформы курса · 2026
        </p>
        <a href="#overview" aria-label="Наверх">
          <ArrowUp />
        </a>
      </footer>
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        aria-labelledby="modalHeading"
      >
        <div>
          <div className="row">
            <small>Рекомендация</small>
            <button
              aria-label="Закрыть"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <h2 id="modalHeading">Переходить поэтапно</h2>
          <p>{conclusion}</p>
          <aside>
            <b>
              Ваш сценарий · {graph} · резерв {reserve}%
            </b>
            <p>{selected}</p>
          </aside>
          <button
            className="primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  conclusion + "\n\nВаш сценарий. " + selected,
                );
                setCopy("Скопировано");
              } catch {
                setCopy("Выделите текст вручную");
              }
            }}
          >
            {copy === "Скопировано" ? <Check /> : <Copy />}
            {copy}
          </button>
        </div>
      </dialog>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
