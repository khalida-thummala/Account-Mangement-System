import supabase from '../config/supabaseClient.js';

export const getBalance = async (req, res) => {
    try {
        const { data: user, error } = await supabase
            .from('users')
            .select('balance')
            .eq('id', req.user.id)
            .single();

        if (error || !user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ balance: user.balance });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getStatement = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Fetch where user is either sender or receiver
        const { data: transactions, error } = await supabase
            .from('transactions')
            .select(`
                id,
                amount,
                transaction_type,
                created_at,
                sender_id,
                receiver_id,
                sender:sender_id (name),
                receiver:receiver_id (name)
            `)
            .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
            .order('created_at', { ascending: false });

        if (error) {
            console.error(error);
            return res.status(500).json({ message: 'Error fetching transactions' });
        }

        const formattedTransactions = transactions.map(tx => {
            let type = '';
            let from = '';
            let to = '';

            // If the user is the sender in the transaction, it is a Debit
            // But if the user also maps to credit transaction, skip rendering it for them specifically if it is a duplicate logged entry, 
            // Wait, earlier logic inserted two rows: one with trans_type=debit, one with trans_type=credit. 
            // Both row have same sender_id and receiver_id!
            // Let's filter first: We only care about rows where:
            // 1. I am sender AND it is marked 'debit'
            // 2. I am receiver AND it is marked 'credit'

            return {
                id: tx.id,
                amount: tx.amount,
                transaction_type: tx.transaction_type,
                created_at: tx.created_at,
                sender_id: tx.sender_id,
                receiver_id: tx.receiver_id,
                sender: tx.sender,
                receiver: tx.receiver
            };
        });

        // Actually map exactly like this:
        const finalStatement = transactions
            .filter(tx => 
                (tx.sender_id === userId && tx.transaction_type === 'debit') ||
                (tx.receiver_id === userId && tx.transaction_type === 'credit')
            )
            .map(tx => {
                const isDebit = tx.transaction_type === 'debit';
                return {
                    id: tx.id,
                    date: new Date(tx.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
                    type: isDebit ? 'Debit' : 'Credit',
                    amount: `₹${tx.amount}`,
                    from: isDebit ? 'You' : (tx.sender ? tx.sender.name : 'Unknown'),
                    to: isDebit ? (tx.receiver ? tx.receiver.name : 'Unknown') : 'You',
                };
            });

        res.json({ statement: finalStatement });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const transferMoney = async (req, res) => {
    const { receiver_id, amount } = req.body;
    const sender_id = req.user.id;

    if (!receiver_id || !amount || amount <= 0) {
        return res.status(400).json({ message: 'Invalid transfer details' });
    }
    
    try {
        const { data: sender, error: senderError } = await supabase
            .from('users')
            .select('balance')
            .eq('id', sender_id)
            .single();

        if (senderError || !sender) {
            return res.status(404).json({ message: 'Sender not found' });
        }

        if (sender.balance < amount) {
            return res.status(400).json({ message: 'Insufficient balance' });
        }

        const { data: receiver, error: receiverError } = await supabase
            .from('users')
            .select('balance')
            .eq('id', receiver_id)
            .single();

        if (receiverError || !receiver) {
            return res.status(404).json({ message: 'Receiver not found' });
        }

        // Sequential updates (not a real database transaction, but fine for simple JS client logic)
        const { error: updateSenderError } = await supabase
            .from('users')
            .update({ balance: Number(sender.balance) - Number(amount) })
            .eq('id', sender_id);
            
        if (updateSenderError) throw updateSenderError;

        const { error: updateReceiverError } = await supabase
            .from('users')
            .update({ balance: Number(receiver.balance) + Number(amount) })
            .eq('id', receiver_id);

        if (updateReceiverError) throw updateReceiverError;

        const debitEntry = {
            sender_id,
            receiver_id,
            amount: Number(amount),
            transaction_type: 'debit',
        };

        const creditEntry = {
            sender_id,
            receiver_id,
            amount: Number(amount),
            transaction_type: 'credit',
        };

        const { error: txError } = await supabase
            .from('transactions')
            .insert([debitEntry, creditEntry]);
            
        if (txError) throw txError;

        res.json({ message: 'Transfer successful' });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during transfer' });
    }
};

// Also route GET /api/users is requested to get users to transfer money to.
// We'll put it here.
export const getUsersToTransfer = async (req, res) => {
    try {
        const { data: users, error } = await supabase
            .from('users')
            .select('id, name, email')
            .neq('id', req.user.id);

        if (error) {
            return res.status(500).json({ message: 'Error fetching users' });
        }

        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
