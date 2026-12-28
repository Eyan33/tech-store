// Library
import { clsx } from 'clsx';

// React
import { useState } from 'react';

// Local
import style from './newsAccount.module.scss';

// Variables global
const dataNews = [
    {
        title: 'Promotional Newsletter',
        content: [
            'Weekly Promotions',
            'Monthly Promotions',
            'Exclusive promotions and limited-time discounts selected for you',
            'Loyalty rewards for members of our customer loyalty programme'
        ]
    },
    {
        title: 'Technology Newsletter',
        content: [
            'Technology corner: discover the latest technology products', 
            'Gaming corner: gaming news, gamer features and major esports tournaments', 
            'Tips and tricks: practical computer and technology guides from industry experts', 
        ],
    },
    {
        title: 'Event Invitations',
        content: [
            'Esports tournaments organised or sponsored by our partners',
            'Free product experience events organised by our partners'
        ]
    }
];
const NewsAccount = () => {
    const [check, setCheck]= useState(true);
    return (
        <main className={clsx(style.main)}>
            <section className={clsx(style.newsAccount)}>
                <section className={clsx(style.newsAccount__head)}>
                    <h1>Notification Preferences</h1>
                </section>
                <section className={clsx(style.newsAccount__body)}>
                    {
                        dataNews.map((item, index) => {
                            return (
                                <section className={clsx(style.newsAccount__body__content)} key={index}>
                                    <h1>{item.title}</h1>
                                    <ul>
                                        {
                                            item.content.map((item, index) => {
                                                return (
                                                    <li key={index}>
                                                        <input 
                                                            type="checkbox" 
                                                            defaultChecked={check}
                                                            onClick={() => setCheck(!check)}
                                                        />
                                                        <span>{item}</span>
                                                    </li>
                                                )
                                            })
                                        }
                                    </ul>
                                </section>
                            )
                        })
                    }
                    <button>Save Changes</button>
                </section>
            </section>
        </main>
    )
}

export default NewsAccount;