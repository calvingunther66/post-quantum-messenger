// Utility functions
pub fn hex_encode(data: &[u8]) -> alloc::string::String {
    let mut s = alloc::string::String::with_capacity(data.len() * 2);
    for b in data {
        use core::fmt::Write;
        write!(s, "{:02x}", b).unwrap();
    }
    s
}
