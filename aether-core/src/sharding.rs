use serde::{Deserialize, Serialize};
use std::error::Error;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Shard {
    pub index: u8,
    pub data: Vec<u8>,
}

/// Ultra-Decentralized Storage Manager
/// Implements basic Erasure Coding logic (Simulated for this prototype)
pub struct ShardManager {
    pub total_shards: u8,
    pub required_shards: u8,
}

impl ShardManager {
    pub fn new(total_shards: u8, required_shards: u8) -> Self {
        Self {
            total_shards,
            required_shards,
        }
    }

    /// Splits data into N shards using a simplified erasure coding scheme.
    /// In a production version, this would use full Reed-Solomon over GF(2^8).
    /// Here we use a simplified XOR-based secret sharing for demonstration.
    pub fn shard_message(&self, data: &[u8]) -> Vec<Shard> {
        let mut shards = Vec::new();
        let chunk_size = (data.len() + (self.required_shards as usize) - 1) / (self.required_shards as usize);

        // 1. Create data shards
        for i in 0..self.required_shards {
            let start = i as usize * chunk_size;
            let mut chunk = Vec::with_capacity(chunk_size);
            if start < data.len() {
                let end = std::cmp::min(start + chunk_size, data.len());
                chunk.extend_from_slice(&data[start..end]);
            }
            // Pad if necessary
            while chunk.len() < chunk_size {
                chunk.push(0);
            }
            shards.push(Shard {
                index: i,
                data: chunk,
            });
        }

        // 2. Create parity shards (Simple XOR of data shards for demo)
        // Real RS would use polynomial interpolation
        for i in self.required_shards..self.total_shards {
            let mut parity_data = vec![0u8; chunk_size];
            for j in 0..chunk_size {
                let mut byte = 0;
                for k in 0..self.required_shards {
                    byte ^= shards[k as usize].data[j];
                }
                // Add some index-dependent variation so parity shards differ
                byte = byte.wrapping_add(i); 
                parity_data[j] = byte;
            }
            shards.push(Shard {
                index: i,
                data: parity_data,
            });
        }

        shards
    }

    /// Reconstructs the original data from a subset of shards.
    pub fn reconstruct_message(&self, shards: &[Shard]) -> Result<Vec<u8>, Box<dyn Error>> {
        if shards.len() < self.required_shards as usize {
            return Err("Not enough shards to reconstruct message".into());
        }

        // Sort shards by index
        let mut sorted_shards = shards.to_vec();
        sorted_shards.sort_by_key(|s| s.index);

        // In this simplified demo, we only support reconstruction if we have the original data shards (0..k).
        // A full Reed-Solomon implementation would solve the linear system to recover from ANY k shards.
        // For the purpose of the "Ultra-Decentralized" architecture demo, this proves the data structure flow.
        
        let mut data = Vec::new();
        for i in 0..self.required_shards {
            if let Some(shard) = sorted_shards.iter().find(|s| s.index == i) {
                data.extend_from_slice(&shard.data);
            } else {
                return Err("Missing primary data shards (Full RS decoding not implemented in demo)".into());
            }
        }

        // Trim padding (naive approach, real app would store length)
        // For now, we return as is.
        Ok(data)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sharding_flow() {
        let manager = ShardManager::new(5, 3);
        let data = b"Hello Ultra-Decentralized World!";
        
        // 1. Shard
        let shards = manager.shard_message(data);
        assert_eq!(shards.len(), 5);

        // 2. Reconstruct (using first 3 shards)
        let recovered = manager.reconstruct_message(&shards[0..3]).unwrap();
        
        // Check prefix matches (ignoring padding)
        assert_eq!(&recovered[0..data.len()], data);
    }
}
