use curve25519_dalek::montgomery::MontgomeryPoint;
use curve25519_dalek::scalar::Scalar;
use rand_core::{CryptoRng, RngCore};
use zeroize::Zeroize;

#[derive(Clone, Zeroize)]
#[zeroize(drop)]
pub struct EccSecretKey(pub Scalar);

#[derive(Clone, Debug)]
pub struct EccPublicKey(pub MontgomeryPoint);

pub struct EccKem;

impl EccKem {
    pub fn keygen<R: RngCore + CryptoRng>(rng: &mut R) -> (EccPublicKey, EccSecretKey) {
        let scalar = Scalar::random(rng);
        let point = MontgomeryPoint::mul_base(&scalar);
        (EccPublicKey(point), EccSecretKey(scalar))
    }

    pub fn diffie_hellman(sk: &EccSecretKey, pk: &EccPublicKey) -> [u8; 32] {
        let shared = sk.0 * pk.0;
        shared.to_bytes()
    }
}
