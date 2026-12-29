'use client';

import { useState, type FormEvent } from 'react';
import { Mail, MapPin, MessageSquare, Send } from 'lucide-react';
import { toast } from 'sonner';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHeader } from '@/components/ui/Common';

export default function ContactPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setSending(true);
        try {
            const mailto = `mailto:hello@pixelmart.io?subject=${encodeURIComponent(
                subject || 'PixelMart inquiry',
            )}&body=${encodeURIComponent(
                `From: ${name} <${email}>\n\n${message}`,
            )}`;
            window.location.href = mailto;
            toast.success('Opening your email app with your message');
            setName('');
            setEmail('');
            setSubject('');
            setMessage('');
        } finally {
            setSending(false);
        }
    };

    return (
        <PublicShell>
            <div className="container-page py-12 md:py-16">
                <PageHeader
                    eyebrow="Get in Touch"
                    title="Contact PixelMart"
                    description="Questions about an order, a seller application, or a listing? Reach out and we will help."
                />

                <div className="mt-10 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
                    <div className="space-y-4">
                        {[
                            {
                                icon: Mail,
                                title: 'Email support',
                                value: 'hello@pixelmart.io',
                                hint: 'We typically reply within one business day.',
                            },
                            {
                                icon: MapPin,
                                title: 'Based in',
                                value: 'Dhaka, Bangladesh',
                                hint: 'Serving creators and buyers worldwide.',
                            },
                            {
                                icon: MessageSquare,
                                title: 'Creator partnerships',
                                value: 'creators@pixelmart.io',
                                hint: 'Have a collection to publish? Talk to us.',
                            },
                        ].map((item) => {
                            const Icon = item.icon;
                            return (
                                <div key={item.title} className="card-surface p-6">
                                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                                        <Icon size={18} />
                                    </span>
                                    <h3 className="mt-4 font-display text-base font-bold">
                                        {item.title}
                                    </h3>
                                    <p className="mt-1 text-sm font-semibold text-ink-strong">
                                        {item.value}
                                    </p>
                                    <p className="mt-1 text-xs text-muted">
                                        {item.hint}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    <form onSubmit={submit} className="card-surface space-y-5 p-7">
                        <h2 className="font-display text-xl font-bold">
                            Send us a message
                        </h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="field-label" htmlFor="contact-name">Your name</label>
                                <input id="contact-name" required className="field-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                            </div>
                            <div>
                                <label className="field-label" htmlFor="contact-email">Email address</label>
                                <input id="contact-email" type="email" required className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                            </div>
                        </div>
                        <div>
                            <label className="field-label" htmlFor="contact-subject">Subject</label>
                            <input id="contact-subject" required className="field-input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="How can we help?" />
                        </div>
                        <div>
                            <label className="field-label" htmlFor="contact-message">Message</label>
                            <textarea id="contact-message" required rows={5} className="field-input resize-y" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us the details…" />
                        </div>
                        <button type="submit" disabled={sending} className="btn btn-primary">
                            <Send size={15} /> Send Message
                        </button>
                    </form>
                </div>
            </div>
        </PublicShell>
    );
}
