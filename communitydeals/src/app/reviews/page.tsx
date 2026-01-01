'use client';

import React, { useState, useEffect } from 'react';
import Header from '../../components/header';
import ReviewCard from '../../components/review-card';
import reviewsData from './ReviewsData.json';

interface Review {
    id: number;
    title: string;
    image: string;
    preview: string;
    fullArticle: string;
}

const ReviewsPage: React.FC = () => {
    const [reviews, setReviews] = useState<Review[]>([]);

    useEffect(() => {
        setReviews(reviewsData as Review[]);
    }, []);

    return (
        <main style={styles.main}>
            <Header />
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Reviews</h1>
                <p style={styles.subtitle}>Explore our reviews and insights on products</p>
            </div>
            <section style={styles.reviewSection}>
                {reviews.map((review) => (
                    <ReviewCard
                        key={review.id}
                        id={review.id}
                        title={review.title}
                        image={review.image}
                        preview={review.preview}
                    />
                ))}
            </section>
        </main>
    );
};

export default ReviewsPage;

const styles = {
    main: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        fontFamily: "'Arial', sans-serif",
        color: '#333',
        backgroundColor: '#f9f9f9',
        padding: '20px',
        maxWidth: '100%',
    } as React.CSSProperties,
    pageHeader: {
        textAlign: 'center',
        padding: '40px 0 20px 0',
    } as React.CSSProperties,
    title: {
        fontSize: '2.5rem',
        fontWeight: '700',
        marginBottom: '10px',
        color: '#222',
        borderBottom: '3px solid #0070f3',
        display: 'inline-block',
        paddingBottom: '5px',
    } as React.CSSProperties,
    subtitle: {
        fontSize: '1.1rem',
        color: '#666',
        marginTop: '5px',
    } as React.CSSProperties,
    reviewSection: {
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '20px',
        width: '100%',
    } as React.CSSProperties,
    '@media (max-width: 768px)': {
        title: {
            fontSize: '1.8rem',
            paddingBottom: '3px',
        },
        subtitle: {
            fontSize: '1rem',
            marginTop: '3px',
        },
        pageHeader: {
            padding: '20px 0 10px 0',
        },
        reviewSection: {
            flexDirection: 'column',
            gap: '10px',
        },
        main: {
            padding: '10px',
        },
    },
    '@media (max-width: 480px)': {
        title: {
            fontSize: '1.5rem',
            paddingBottom: '2px',
        },
        subtitle: {
            fontSize: '0.9rem',
        },
        reviewSection: {
            gap: '5px',
        },
    },
};