mod card_images {
    include!(concat!(env!("OUT_DIR"), "/card_images.rs"));
}

pub struct Asset {
    pub mime: &'static str,
    pub cache: &'static str,
    pub bytes: &'static [u8],
}

const NO_STORE: &str = "no-store, max-age=0";
const CACHE_DATA: &str = "public, max-age=3600";
const CACHE_IMAGE: &str = "public, max-age=86400";

const CATALOG_JSON: &[u8] = include_bytes!("../../tarot-assets/tarot-cards.json");

pub fn get_asset(path: &str) -> Option<Asset> {
    if let Some(name) = path.strip_prefix("/images/") {
        return card_images::get_image(name).map(|bytes| Asset {
            mime: "image/webp",
            cache: CACHE_IMAGE,
            bytes,
        });
    }

    match path {
        "/" | "/index.html" => Some(Asset {
            mime: "text/html; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/index.html"),
        }),
        "/styles/base.css" => Some(Asset {
            mime: "text/css; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/styles/base.css"),
        }),
        "/styles/themes.css" => Some(Asset {
            mime: "text/css; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/styles/themes.css"),
        }),
        "/styles/table.css" => Some(Asset {
            mime: "text/css; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/styles/table.css"),
        }),
        "/styles/stage.css" => Some(Asset {
            mime: "text/css; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/styles/stage.css"),
        }),
        "/styles/drawer.css" => Some(Asset {
            mime: "text/css; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/styles/drawer.css"),
        }),
        "/styles/grimoire.css" => Some(Asset {
            mime: "text/css; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/styles/grimoire.css"),
        }),
        "/styles/mystic.css" => Some(Asset {
            mime: "text/css; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/styles/mystic.css"),
        }),
        "/js/profiles.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/profiles.js"),
        }),
        "/js/lenormand.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/lenormand.js"),
        }),
        "/js/skins.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/skins.js"),
        }),
        "/js/audio.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/audio.js"),
        }),
        "/js/particles.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/particles.js"),
        }),
        "/js/reveal-popup.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/reveal-popup.js"),
        }),
        "/js/analysis.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/analysis.js"),
        }),
        "/js/tarot-data.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/tarot-data.js"),
        }),
        "/js/api.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/api.js"),
        }),
        "/js/toast.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/toast.js"),
        }),
        "/js/shuffle-anim.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/shuffle-anim.js"),
        }),
        "/js/render.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/render.js"),
        }),
        "/js/grimoire.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/grimoire.js"),
        }),
        "/js/app.js" => Some(Asset {
            mime: "text/javascript; charset=utf-8",
            cache: NO_STORE,
            bytes: include_bytes!("../../web/js/app.js"),
        }),
        "/data/tarot-cards.json" => Some(Asset {
            mime: "application/json; charset=utf-8",
            cache: CACHE_DATA,
            bytes: CATALOG_JSON,
        }),
        _ => None,
    }
}
