'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Header from '../../../components/header';
import reviewsData from '../ReviewsData.json';

// Define the type for a review, including an optional affiliate link
interface Review {
    id: number;
    title: string;
    image: string;
    preview: string;
    fullArticle: string;
    affiliateLink?: string; // Optional affiliate link field
}

const ReviewPage: React.FC = () => {
    const params = useParams();
    const id = params.id;

    // Find the review by ID
    const review = (reviewsData as Review[]).find((r) => r.id === Number(id));

    if (!review) {
        return <p style={styles.notFound}>Review not found</p>;
    }

    return (
        <main style={styles.main}>
            <Header />
            <article style={styles.article}>
                <h1 style={styles.title}>{review.title}</h1>
                <img src={review.image} alt={review.title} style={styles.image} />
                <div
                    style={styles.fullArticle}
                    dangerouslySetInnerHTML={{ __html: review.fullArticle }}
                ></div>
                {review.affiliateLink && (
                    <a href={review.affiliateLink} target="_blank" rel="noopener noreferrer" style={styles.buyButton}>
                        Buy Now on Amazon
                    </a>
                )}
            </article>
        </main>
    );
};

export default ReviewPage;

// Inline styles for the review article page
const styles = {
    main: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '40px 20px',
        fontFamily: "'Arial', sans-serif",
        color: '#333',
        backgroundColor: '#f9f9f9',
    } as React.CSSProperties,
    article: {
        maxWidth: '800px',
        width: '100%',
        backgroundColor: '#fff',
        padding: '30px',
        borderRadius: '10px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        lineHeight: '1.7',
        marginBottom: '40px',
    } as React.CSSProperties,
    title: {
        fontSize: '2.5rem',
        fontWeight: 'bold',
        marginBottom: '20px',
        textAlign: 'center',
        color: '#222',
        borderBottom: '2px solid #0070f3',
        paddingBottom: '10px',
    } as React.CSSProperties,
    image: {
        width: '100%',
        maxHeight: '400px',
        objectFit: 'contain',
        borderRadius: '10px',
        margin: '20px 0',
    } as React.CSSProperties,
    fullArticle: {
        fontSize: '1.2rem',
        color: '#555',
        textAlign: 'justify',
        marginTop: '20px',
        lineHeight: '1.8',
    } as React.CSSProperties,
    notFound: {
        fontSize: '1.5rem',
        color: '#ff6347',
        textAlign: 'center',
        marginTop: '40px',
    } as React.CSSProperties,
    buyButton: {
        display: 'block',              // Make button a block-level element to center it
        margin: '30px auto 0',          // Center horizontally, with top margin
        padding: '12px 24px',
        fontSize: '1rem',
        color: '#fff',
        backgroundColor: '#ff9900',
        textDecoration: 'none',
        borderRadius: '6px',
        textAlign: 'center',
        transition: 'background-color 0.3s ease',
    } as React.CSSProperties,
};