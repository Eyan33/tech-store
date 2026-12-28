import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import images from 'assets/images';
import { useTranslation } from 'react-i18next';
import style from './footer.module.scss';

const Footer = () => {
    const { t } = useTranslation(['information']);

    return (
        <footer className={clsx(style.footer)}>
            <div className={clsx(style.footer__main)}>
                <div className={clsx(style.footer__brand)}>
                    <Link to="/" className={clsx(style.footer__logo)}>
                        <img src={images.footer.logon} alt="Tech Store" />
                        <span>Tech Store</span>
                    </Link>
                    <p>{t('information.slogan')}</p>
                </div>

                <div className={clsx(style.footer__details)}>
                    <h2>{t('information.street.title')}</h2>
                    <p>{t('information.street.address')}</p>
                    <p>{t('information.street.time_open')}</p>
                    <Link to="/contact">{t('information.support.title')}</Link>
                </div>
            </div>

            <div className={clsx(style.footer__bottom)}>
                <span>{t('information.copyright')}</span>
            </div>
        </footer>
    );
};

export default Footer;
