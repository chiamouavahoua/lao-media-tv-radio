/* ===== ຕັ້ງຄ່າຫຼັກ: ປ່ຽນຄ່າຢູ່ບ່ອນນີ້ບ່ອນດຽວ ===== */
const CONFIG = {
    // true = ໃຊ້ Test Stream / Demo | false = ໃຊ້ Stream ຈິງ
    TEST_MODE: true,

    STATION_NAME: "VTE9 CHANNEL",

    // Stream ຈິງ (ໃຊ້ເມື່ອ TEST_MODE = true)
    TV_STREAM_URL: "https://config-sticks-phrase-heroes.trycloudflare.com/mystream/index.m3u8",       // .m3u8 ຫຼື .mp4
    RADIO_STREAM_URL: "YOUR_RADIO_STREAM_URL", // mp3 / aac / Icecast / .m3u8

    // Stream ສຳລັບທົດສອບ (ໃຊ້ເມື່ອ TEST_MODE = true)
    TEST_TV_STREAM_URL: "https://config-sticks-phrase-heroes.trycloudflare.com/mystream/index.m3u8",
    TEST_RADIO_STREAM_URL: "https://ice1.somafm.com/groovesalad-128-mp3",

    // ບໍ່ບັງຄັບ: URL JSON ຂອງ Now Playing  ຮູບແບບ {"title":"...","host":"..."}
    NOWPLAYING_URL: "https://config-sticks-phrase-heroes.trycloudflare.com/mystream/index.m3u8",

    LOGO: "images/logo.png",
    FACEBOOK_URL: "https://www.facebook.com/vte9cha",
    YOUTUBE_URL: "https://www.youtube.com/@vte9channel",
    TIKTOK_URL: "https://www.tiktok.com/@vte9_channel?is_from_webapp=1&sender_device=pc",
    ADDRESS: "ນະຄອນຫຼວງວຽງຈັນ, ສປປ ລາວ",
    PHONE: "+856 20 9633 0466",
    EMAIL: "vte9channel@gmail.com"
};
CONFIG.tvUrl = () => CONFIG.TEST_MODE ? CONFIG.TEST_TV_STREAM_URL : CONFIG.TV_STREAM_URL;
CONFIG.radioUrl = () => CONFIG.TEST_MODE ? CONFIG.TEST_RADIO_STREAM_URL : CONFIG.RADIO_STREAM_URL;
