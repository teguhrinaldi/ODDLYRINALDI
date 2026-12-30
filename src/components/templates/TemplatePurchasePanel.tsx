'use client';

import { useRef } from 'react';
import { ExternalLink, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { WHATSAPP_NUMBER } from '@/data/customWebsite';
import PillButton from '@/components/ui/PillButton';
import type { Template } from '@/data/templates';
import { useLanguage } from '@/components/LanguageProvider';

export default function TemplatePurchasePanel({
	template,
}: {
	template: Template;
}) {
	const { language } = useLanguage();
	const dialogRef = useRef<HTMLDialogElement>(null);
	const isIndonesian = language === 'id';
	const includesUpdates = template.included.includes('3 months of free updates');
	const productName = template.slug === 'neural' ? 'Projectly (NEURAL)' : template.name;
	const message = isIndonesian
		? `Halo Oddlyrinaldi! Saya tertarik membeli ${productName} (${template.price} USD). Bagaimana cara pembeliannya?`
		: `Hi Oddlyrinaldi! I'm interested in buying ${productName} (${template.price} USD). How can I purchase it?`;
	const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
	return (
		<div className="rounded-2xl border border-ink/10 bg-paper p-6 sm:p-7">
			<div className="flex items-baseline gap-1.5">
				<span className="font-display text-4xl font-extrabold tracking-tight text-ink">
					${template.price}
				</span>
				<span className="text-sm text-ink/50">
					{template.currency} ·{' '}
					{language === 'id' ? 'sekali bayar' : 'one-time'}
				</span>
			</div>

			<div className="mt-6 flex flex-col gap-3">
				<button
					type="button"
					aria-haspopup="dialog"
					onClick={() => dialogRef.current?.showModal()}
					data-cursor="buy"
					className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-black-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
				>
					{language === 'id'
						? `Beli Template — $${template.price}`
						: `Buy Template — $${template.price}`}
				</button>

				{template.liveDemoUrl ? (
					<PillButton
						href={template.liveDemoUrl}
						target="_blank"
						rel="noreferrer noopener"
						variant="outline"
						cursorLabel="explore"
						className="w-full justify-center"
					>
						{language === 'id' ? 'Lihat Demo Langsung' : 'View Live Demo'}
						<ExternalLink className="h-3.5 w-3.5" />
					</PillButton>
				) : (
					<button
						type="button"
						disabled
						className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/15 px-6 py-3 text-sm font-semibold text-ink/35"
					>
						{language === 'id'
							? 'Demo Langsung — Segera Hadir'
							: 'Live Demo — Coming Soon'}
					</button>
				)}
			</div>

			<dialog
				ref={dialogRef}
				aria-labelledby="purchase-dialog-title"
				aria-describedby="purchase-dialog-description"
				onClick={(event) => {
					if (event.target === event.currentTarget) event.currentTarget.close();
				}}
				className="purchase-dialog fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-ink/10 bg-cream p-0 text-ink shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
			>
				<div className="relative p-6 sm:p-8" key={language}>
					<button
						type="button"
						aria-label={isIndonesian ? 'Tutup dialog pembelian' : 'Close purchase dialog'}
						onClick={() => dialogRef.current?.close()}
						className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 hover:bg-ink/5 focus-visible:outline-2"
					>
						<X className="h-5 w-5" aria-hidden="true" />
					</button>
					<p className="font-hand text-xl text-coral">{isIndonesian ? 'Pilihanmu!' : 'Your choice!'}</p>
					<h2 id="purchase-dialog-title" className="mt-2 pr-8 font-display text-2xl font-extrabold tracking-tight">
						{productName}
					</h2>
					<p className="mt-1 text-sm font-semibold text-ink/70">${template.price} {template.currency}</p>
					<p id="purchase-dialog-description" className="mt-4 text-sm leading-relaxed text-ink/65">
						{isIndonesian ? 'Pilih cara pembelian yang paling nyaman untukmu.' : 'Choose how you would like to purchase this template.'}
					</p>
					<div className="mt-6 grid gap-3">
						<a href={template.purchaseUrl} target="_blank" rel="noopener noreferrer" onClick={() => dialogRef.current?.close()} className="flex items-center gap-3 rounded-xl bg-ink p-4 text-cream transition-colors hover:bg-black-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
							<ShoppingBag className="h-5 w-5 shrink-0" aria-hidden="true" />
							<span className="flex-1">
								<span className="block text-sm font-semibold">{isIndonesian ? 'Beli di Getly' : 'Buy on Getly'}</span>
								<span className="mt-1 block text-xs text-cream/70">{isIndonesian ? 'Checkout lewat marketplace' : 'Marketplace checkout'}</span>
							</span>
							<ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
						</a>
						<a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={() => dialogRef.current?.close()} className="flex items-center gap-3 rounded-xl border border-ink/20 bg-paper p-4 transition-colors hover:border-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
							<MessageCircle className="h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
							<span className="flex-1">
								<span className="block text-sm font-semibold">{isIndonesian ? 'Beli lewat WhatsApp' : 'Buy via WhatsApp'}</span>
								<span className="mt-1 block text-xs text-ink/60">{isIndonesian ? 'Chat langsung dengan studio' : 'Chat directly with the studio'}</span>
							</span>
							<ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
						</a>
					</div>
				</div>
			</dialog>

			<p className="mt-5 text-xs leading-relaxed text-ink/45">
				{includesUpdates
					? (isIndonesian ? 'Dikirim langsung. Termasuk seluruh source code, dan pembaruan gratis selama 3 bulan.' : 'Instant delivery. Full source code and 3 months of free updates included.')
					: (isIndonesian ? 'Dikirim langsung. Termasuk source code dan panduan instalasi.' : 'Instant delivery. Source code and setup documentation included.')}
			</p>
		</div>
	);
}
