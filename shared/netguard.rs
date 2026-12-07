//! Host and Origin checks for the phone-facing server. Shared by every project that uses it: edit it in
//! the cuppa plugin repo (shared/) and run `harness.mjs sync --write`, never in a project copy.
use std::net::IpAddr;

/// The address the client used must be one a person would type: an IP address, `localhost`, this PC's name or
/// its `.local` form (`my-pc.local`, which Windows answers itself). Any other name, `.local` ones included, is
/// refused: a stranger's page on the same network could otherwise re-point `evil.local` at this PC and be
/// trusted as a local request. That is what stops DNS rebinding.
pub fn host_allowed(host: &str, machine: &str) -> bool {
    let name = match host.strip_prefix('[') {
        Some(rest) => rest.split(']').next().unwrap_or(""),
        None => match host.rsplit_once(':') {
            Some((n, port)) if !port.is_empty() && port.bytes().all(|b| b.is_ascii_digit()) => n,
            _ => host,
        },
    };
    if name.is_empty() {
        return false;
    }
    let lower = name.to_ascii_lowercase();
    name.parse::<IpAddr>().is_ok()
        || lower == "localhost"
        || (!machine.is_empty() && {
            let m = machine.to_ascii_lowercase();
            lower == m || lower.strip_suffix(".local") == Some(m.as_str())
        })
}

/// A request that carries an `Origin` (every browser WebSocket and every cross-site fetch does) must come from
/// the page this server itself serves: the origin's host and port must equal the `Host` header.
pub fn origin_matches(origin: &str, host: &str) -> bool {
    let rest = origin.strip_prefix("http://").or_else(|| origin.strip_prefix("https://"));
    rest.is_some_and(|authority| authority.eq_ignore_ascii_case(host))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hosts_people_type_are_allowed() {
        for h in [
            "192.168.1.20:1990",
            "127.0.0.1:1990",
            "[::1]:1990",
            "localhost:1990",
            "localhost",
            "my-pc:1990",
            "MY-PC:1990",
            "my-pc.local:1990",
            "MY-PC.LOCAL",
            "10.0.0.5",
        ] {
            assert!(host_allowed(h, "My-PC"), "{h}");
        }
    }

    #[test]
    fn rebinding_style_hosts_are_refused() {
        for h in [
            "",
            "evil.example:1990",
            "evil.example",
            "my-pc.evil.example:1990",
            ":1990",
            "attacker.com:80",
            "evil.local:1990",
            "laptop.local",
            "x.localhost:1990",
            "my-pc.local.evil.example",
        ] {
            assert!(!host_allowed(h, "My-PC"), "{h}");
        }
    }

    #[test]
    fn origin_must_equal_the_host() {
        assert!(origin_matches("http://192.168.1.20:1990", "192.168.1.20:1990"));
        assert!(origin_matches("http://MY-PC:1990", "my-pc:1990"));
        assert!(!origin_matches("http://evil.example", "192.168.1.20:1990"));
        assert!(!origin_matches("http://192.168.1.20:8080", "192.168.1.20:1990"));
        assert!(!origin_matches("null", "192.168.1.20:1990"));
        assert!(!origin_matches("", "192.168.1.20:1990"));
        assert!(!origin_matches("chrome-extension://abc", "192.168.1.20:1990"));
    }
}
