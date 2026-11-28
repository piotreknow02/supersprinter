//! supersprinter's domain model: book text, the RSVP frame stream, themes,
//! and font resolution, shared by the CLI and GUI binaries.

pub mod book;
pub mod font;
pub mod frame;
pub mod theme;

pub use book::load_book;
pub use font::{ResolvedFont, resolve_font};
pub use frame::{Frame, FramePos, first_pos, frame_at, frames, next_pos, pivot_index, seek_pos};
pub use theme::{DEFAULT_FONT, Rgb, Theme, load_theme};
