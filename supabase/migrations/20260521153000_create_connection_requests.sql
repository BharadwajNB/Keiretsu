-- Create connection_requests table
CREATE TABLE IF NOT EXISTS public.connection_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    intent TEXT NOT NULL,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT no_self_connection CHECK (sender_id <> receiver_id)
);

-- Enable Row Level Security
ALTER TABLE public.connection_requests ENABLE ROW LEVEL SECURITY;

-- Select policy: users can see requests they sent or received
CREATE POLICY "Users can view own connection requests" 
ON public.connection_requests 
FOR SELECT 
USING (
    auth.uid() IN (
        SELECT user_id FROM public.profiles WHERE id = sender_id OR id = receiver_id
    )
);

-- Insert policy: users can insert requests as sender
CREATE POLICY "Users can insert connection requests" 
ON public.connection_requests 
FOR INSERT 
WITH CHECK (
    auth.uid() IN (
        SELECT user_id FROM public.profiles WHERE id = sender_id
    )
);

-- Update policy: receivers can update request status (accept/decline)
CREATE POLICY "Receivers can update request status" 
ON public.connection_requests 
FOR UPDATE 
USING (
    auth.uid() IN (
        SELECT user_id FROM public.profiles WHERE id = receiver_id
    )
)
WITH CHECK (
    auth.uid() IN (
        SELECT user_id FROM public.profiles WHERE id = receiver_id
    )
);

-- Create indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_connection_requests_sender_id ON public.connection_requests(sender_id);
CREATE INDEX IF NOT EXISTS idx_connection_requests_receiver_id ON public.connection_requests(receiver_id);
CREATE INDEX IF NOT EXISTS idx_connection_requests_status ON public.connection_requests(status);
