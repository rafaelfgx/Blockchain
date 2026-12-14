public sealed record Blockchain
{
    private const int Difficulty = 5;

    private const decimal Reward = 1;

    private List<Transaction> Transactions = [];

    public List<Block> Blocks { get; } = [new(default, default)];

    public bool Valid => Enumerable.Range(1, Blocks.Count - 1).All(i => Blocks[i].Hash == Blocks[i].ComputeHash() && Blocks[i].PreviousHash == Blocks[i - 1].Hash);

    public void Add(Transaction transaction)
    {
        Transactions.Add(transaction);
        Console.WriteLine($"[TRANSACTION] From: {transaction.From} To: {transaction.To} Amount: {transaction.Amount}\n");
    }

    public void Mine(Guid address)
    {
        Console.WriteLine("[MINING STARTED]\n");
        Add(new(Guid.Empty, address, Reward));
        var block = new Block(Blocks[^1], Transactions);
        block.Mine(Difficulty);
        Blocks.Add(block);
        Transactions = [];
        Console.WriteLine($"[MINING FINISHED] Nonce: {block.Nonce} Hash: {block.Hash}\n");
    }

    public override string ToString() => JsonSerializer.Serialize(this, new JsonSerializerOptions { WriteIndented = true });
}
