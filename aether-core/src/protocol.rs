use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum MessageType {
    Handshake {
        public_key: Vec<u8>, // HybridPublicKey serialized
    },
    EncryptedMessage {
        ciphertext: Vec<u8>,
        nonce: Vec<u8>,
    },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AetherMessage {
    pub sender_id: String,
    pub content: MessageType,
    pub timestamp: u64,
}
