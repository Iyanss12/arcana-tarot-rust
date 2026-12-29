use std::env;
use std::fs;
use std::path::PathBuf;

fn main() {
    println!("cargo:rerun-if-changed=tarot-assets/images");
    println!("cargo:rerun-if-changed=tarot-assets/tarot-cards.json");

    let manifest_dir = PathBuf::from(env::var("CARGO_MANIFEST_DIR").expect("CARGO_MANIFEST_DIR"));
    let images_dir = manifest_dir.join("tarot-assets").join("images");

    let mut names: Vec<String> = fs::read_dir(&images_dir)
        .expect("Failed to read tarot-assets/images")
        .filter_map(|entry| entry.ok())
        .filter_map(|entry| {
            let path = entry.path();
            if !path.is_file() {
                return None;
            }
            let ext = path.extension()?.to_str()?;
            if !ext.eq_ignore_ascii_case("webp") {
                return None;
            }
            path.file_name()?.to_str().map(ToString::to_string)
        })
        .collect();

    names.sort();

    let mut code = String::from("pub fn get_image(name: &str) -> Option<&'static [u8]> {\n    match name {\n");
    for name in &names {
        let escaped = name.replace('\\', "\\\\").replace('"', "\\\"");
        code.push_str(&format!(
            "        \"{escaped}\" => Some(include_bytes!(concat!(env!(\"CARGO_MANIFEST_DIR\"), \"/tarot-assets/images/{escaped}\"))),\n"
        ));
    }
    code.push_str("        _ => None,\n    }\n}\n");

    let out_dir = PathBuf::from(env::var("OUT_DIR").expect("OUT_DIR"));
    fs::write(out_dir.join("card_images.rs"), code).expect("Failed to write card_images.rs");
}
