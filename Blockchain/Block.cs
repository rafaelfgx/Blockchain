public sealed record Block
{
    public long Index { get; }

    public DateTime DateTime { get; } = DateTime.UtcNow;

    public IReadOnlyList<Transaction> Transactions { get; }

    public string PreviousHash { get; }

    public long Nonce { get; private set; }

    public string Hash { get; private set; }

    public Block(Block previous, IReadOnlyList<Transaction> transactions)
    {
        Index = previous?.Index + 1 ?? 0;
        PreviousHash = previous?.Hash;
        Transactions = transactions ?? [];
        Hash = ComputeHash();
    }

    public void Mine(int difficulty)
    {
        var prefix = new string('0', difficulty);

        while (!Hash.StartsWith(prefix, StringComparison.Ordinal))
        {
            Nonce++;
            Hash = ComputeHash();
        }
    }

    public string ComputeHash() => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes($"{Index}{DateTime:O}{PreviousHash}{Nonce}{JsonSerializer.Serialize(Transactions)}")));
}
