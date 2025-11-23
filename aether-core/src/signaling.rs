use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum CallSignal {
    /// Sent to initiate a call
    Offer {
        sdp: String,
        call_type: CallType,
    },
    /// Sent to accept a call
    Answer {
        sdp: String,
    },
    /// ICE Candidates for NAT traversal
    IceCandidate {
        candidate: String,
        sdp_mid: String,
        sdp_mline_index: u16,
    },
    /// End the call
    HangUp,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum CallType {
    Audio,
    Video,
}

/// Wrapper for signaling messages to be sent over the P2P mesh
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SignalingMessage {
    pub call_id: String,
    pub signal: CallSignal,
}
