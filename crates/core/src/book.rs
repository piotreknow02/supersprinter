//! Book loading: raw UTF-8 text in, whitespace-normalized frames later.

use anyhow::Context as _;
use std::path::Path;

/// Read a book file as UTF-8 text. Whitespace normalization happens later in
/// [`crate::frame::frames`]; nothing else is stripped.
///
/// # Errors
///
/// Returns an error if the file cannot be read or is not valid UTF-8.
pub fn load_book(path: &Path) -> anyhow::Result<String> {
    std::fs::read_to_string(path).with_context(|| format!("failed to read book {}", path.display()))
}
