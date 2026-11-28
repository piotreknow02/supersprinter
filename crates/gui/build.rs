#[cfg(target_os = "windows")]
fn main() {
    println!("cargo:rerun-if-changed=windows/supersprinter.rc");
    println!("cargo:rerun-if-changed=../../assets/supersprinter.ico");
    // The icon is cosmetic: warn but keep the build green, and surface the
    // "missing compiler" case too (a plain `manifest_optional()` would hide it).
    match embed_resource::compile("windows/supersprinter.rc", embed_resource::NONE) {
        embed_resource::CompilationResult::Failed(e) => {
            println!("cargo:warning=failed to compile Windows resources: {e}");
        }
        embed_resource::CompilationResult::NotAttempted(e) => {
            println!("cargo:warning=Windows resources not compiled (icon will be missing): {e}");
        }
        _ => {}
    }
}

#[cfg(not(target_os = "windows"))]
fn main() {}
