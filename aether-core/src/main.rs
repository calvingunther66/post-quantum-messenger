use aether_core::node::AetherNode;
use tokio::signal;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    env_logger::init();
    println!("Starting Aether Server Node...");

    // In a real server, we might load keys from a config file
    // For now, we generate a new identity on startup
    let mut node = AetherNode::new(None).await?;

    println!("Server Node is running. Press Ctrl+C to stop.");

    // Run the node in the background
    tokio::spawn(async move {
        node.run().await;
    });

    // Wait for shutdown signal
    match signal::ctrl_c().await {
        Ok(()) => {
            println!("Shutting down server...");
        }
        Err(err) => {
            eprintln!("Unable to listen for shutdown signal: {}", err);
        }
    }

    Ok(())
}
