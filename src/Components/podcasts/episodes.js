import signalCover from "../../assets/podcasts/signal.jpg";
import interfaceCover from "../../assets/podcasts/interface.jpg";
import learningCover from "../../assets/podcasts/learning.jpg";
import latencyCover from "../../assets/podcasts/latency.jpg";
import signalVideo from "../../assets/podcasts/signal.mp4";
import interfaceVideo from "../../assets/podcasts/interface.mp4";
import learningAudio from "../../assets/podcasts/learning.m4a";
import latencyAudio from "../../assets/podcasts/latency.m4a";

export const episodeTypes = { video: "ویدیو", audio: "صوت" };

export const episodes = [
  {
    id: "the-next-step",
    type: "video",
    title: "اولین قدم یک رابط خوب",
    category: "طراحی محصول",
    description: "چطور یک اقدام اصلی، مسیر استفاده از محصول را روشن‌تر می‌کند؟",
    transcript: "یک رابط خوب قدم بعدی را روشن می‌کند. کاری را که کاربر برای انجامش آمده مشخص کنید، دکمهٔ آن را واضح نام‌گذاری کنید و بقیهٔ صفحه را در خدمت همان کار بچینید. بعد ببینید کسی بدون راهنمایی شما چطور از صفحه استفاده می‌کند. اولین حرکتش نشان می‌دهد چه چیزی جای بهتر شدن دارد.",
    image: signalCover,
    media: signalVideo,
    seconds: 16,
  },
  {
    id: "demo-that-works",
    type: "video",
    title: "از ایده تا دموی قابل‌استفاده",
    category: "توسعهٔ نرم‌افزار",
    description: "ساختن یک دموی کوچک که بتوانید با آن یک وظیفهٔ واقعی را امتحان کنید.",
    transcript: "دمو را با یک وظیفهٔ واقعی شروع کنید. فقط به اندازه‌ای رابط بسازید که کار تمام شود و تا وقتی مسیر شکل می‌گیرد از دادهٔ نمونه استفاده کنید. وقتی توانستید وظیفه را دو بار پشت سر هم انجام دهید، یک API واقعی و کوچک وصل کنید. حالا چیزی دارید که می‌شود آن را آزمود.",
    image: interfaceCover,
    media: interfaceVideo,
    seconds: 16,
  },
  {
    id: "learn-by-building",
    type: "audio",
    title: "یادگیری با پروژه‌های کوچک",
    category: "مسیر یادگیری",
    description: "یک تمرین کوچک برای پیدا کردن چیزهایی که هنوز خوب یاد نگرفته‌اید.",
    transcript: "یک پروژهٔ کوچک سؤالی به شما می‌دهد که باید جوابش را پیدا کنید. یک ابزار سادهٔ ثبت عادت با یک صفحه و یک عمل بسازید. هر جا سرعتتان کم شد یادداشت کنید. در پایان یکی از همان بخش‌ها را بردارید و فردا بدون نگاه کردن به کد قبلی دوباره بسازید.",
    image: learningCover,
    media: learningAudio,
    seconds: 16,
  },
  {
    id: "waiting-for-ai",
    type: "audio",
    title: "وقتی پاسخ مدل دیر می‌رسد",
    category: "هوش مصنوعی",
    description: "چند تصمیم ساده برای زمانی که تولید پاسخ هوش مصنوعی طول می‌کشد.",
    transcript: "وقتی پاسخ هوش مصنوعی زمان می‌برد، به کاربر راهی برای ادامه بدهید. متن را به محض رسیدن نشان دهید، درخواست اولیه را در معرض دید نگه دارید و یک دکمهٔ توقف بگذارید. اگر درخواست با خطا روبه‌رو شد، متن کاربر را نگه دارید تا بتواند دوباره تلاش کند.",
    image: latencyCover,
    media: latencyAudio,
    seconds: 18,
  },
];
