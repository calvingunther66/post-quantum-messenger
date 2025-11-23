use crate::ecc::{EccKem, EccPublicKey, EccSecretKey};
use crate::lattice::{LatticeCiphertext, LatticeKem, LatticePublicKey, LatticeSecretKey};
use rand_core::{CryptoRng, RngCore};
use sha3::{Digest, Sha3_256};
use zeroize::Zeroize;

#[derive(Clone, Debug)]
pub struct HybridPublicKey {
    pub lattice: LatticePublicKey,
    pub ecc: EccPublicKey,
}

#[derive(Clone, Zeroize)]
#[zeroize(drop)]
pub struct HybridSecretKey {
    pub lattice: LatticeSecretKey,
    pub ecc: EccSecretKey,
}

#[derive(Clone, Debug)]
pub struct HybridCiphertext {
    pub lattice: LatticeCiphertext,
    pub ecc: [u8; 32], // Ephemeral public key from sender for ECDH
}

#[derive(Clone, Zeroize)]
#[zeroize(drop)]
pub struct HybridSharedSecret(pub [u8; 32]);

pub struct HybridKem;

impl HybridKem {
    pub fn keygen<R: RngCore + CryptoRng>(rng: &mut R) -> (HybridPublicKey, HybridSecretKey) {
        let (l_pk, l_sk) = LatticeKem::keygen(rng);
        let (e_pk, e_sk) = EccKem::keygen(rng);

        (
            HybridPublicKey {
                lattice: l_pk,
                ecc: e_pk,
            },
            HybridSecretKey {
                lattice: l_sk,
                ecc: e_sk,
            },
        )
    }

    pub fn encapsulate<R: RngCore + CryptoRng>(
        pk: &HybridPublicKey,
        rng: &mut R,
    ) -> (HybridCiphertext, HybridSharedSecret) {
        // 1. Lattice Encapsulation
        let (l_ct, l_ss) = LatticeKem::encapsulate(&pk.lattice, rng);

        // 2. ECC "Encapsulation" (Ephemeral ECDH)
        let (ephemeral_pk, ephemeral_sk) = EccKem::keygen(rng);
        let e_ss = EccKem::diffie_hellman(&ephemeral_sk, &pk.ecc);

        // 3. Combine Secrets (KDF)
        let mut hasher = Sha3_256::new();
        hasher.update(b"QuantumGuard_Hybrid_v1");
        hasher.update(&l_ss);
        hasher.update(&e_ss);
        let combined: [u8; 32] = hasher.finalize().into();

        (
            HybridCiphertext {
                lattice: l_ct,
                ecc: ephemeral_pk.0.to_bytes(),
            },
            HybridSharedSecret(combined),
        )
    }

    pub fn decapsulate(
        sk: &HybridSecretKey,
        ct: &HybridCiphertext,
    ) -> Option<HybridSharedSecret> {
        // 1. Lattice Decapsulation
        let l_ss = LatticeKem::decapsulate(&sk.lattice, &ct.lattice);

        // 2. ECC Decapsulation
        // Reconstruct ephemeral point
        let ephemeral_point = curve25519_dalek::montgomery::MontgomeryPoint(ct.ecc);
        let ephemeral_pk = EccPublicKey(ephemeral_point);
        let e_ss = EccKem::diffie_hellman(&sk.ecc, &ephemeral_pk);

        // 3. Combine Secrets
        let mut hasher = Sha3_256::new();
        hasher.update(b"QuantumGuard_Hybrid_v1");
        hasher.update(&l_ss);
        hasher.update(&e_ss);
        let combined: [u8; 32] = hasher.finalize().into();

        Some(HybridSharedSecret(combined))
    }
}
