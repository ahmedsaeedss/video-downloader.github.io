const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Real API endpoint for downloading videos using Cobalt API
app.post('/api/download', async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'Please provide a valid URL.' });
    }

    const ytdl = require('@distube/ytdl-core');

    try {
        let title = 'Downloaded Video';
        let thumbnail = 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80';
        let formats = [];
        let platform = 'Unknown';

        // 1. Identify platform
        if (url.includes('youtube.com') || url.includes('youtu.be')) platform = 'YouTube';
        else if (url.includes('instagram.com')) platform = 'Instagram';
        else if (url.includes('tiktok.com')) platform = 'TikTok';
        else if (url.includes('twitter.com') || url.includes('x.com')) platform = 'Twitter/X';
        else if (url.includes('facebook.com') || url.includes('fb.watch')) platform = 'Facebook';

        // We will natively support YouTube using the reliable 'ytdl-core' library.
        if (platform === 'YouTube') {
            try {
                if (!ytdl.validateURL(url)) {
                    return res.status(400).json({ error: 'Invalid YouTube URL provided.' });
                }

                let info = await ytdl.getInfo(url);
                title = info.videoDetails.title;
                thumbnail = info.videoDetails.thumbnails[info.videoDetails.thumbnails.length - 1].url;

                // Filter for video formats with both video & audio
                let videoFormats = ytdl.filterFormats(info.formats, 'videoandaudio');

                // Fallback if no muxed format exists
                if (videoFormats.length === 0) {
                    videoFormats = ytdl.filterFormats(info.formats, 'video');
                }

                videoFormats.forEach(format => {
                    if (format.qualityLabel) {
                        formats.push({
                            quality: format.qualityLabel,
                            type: format.container || 'mp4',
                            size: 'Auto',
                            url: format.url
                        });
                    }
                });

                // Add audio-only format
                let audioFormats = ytdl.filterFormats(info.formats, 'audioandvideo').length > 0 ?
                    ytdl.filterFormats(info.formats, 'audioonly') : [];

                if (audioFormats.length > 0) {
                    formats.push({
                        quality: 'Audio',
                        type: 'mp3',
                        size: 'Auto',
                        url: audioFormats[0].url
                    });
                }

                // Remove duplicates based on qualityLabel
                const uniqueFormats = [];
                const map = new Map();
                for (const item of formats) {
                    if (!map.has(item.quality)) {
                        map.set(item.quality, true);
                        uniqueFormats.push(item);
                    }
                }
                formats = uniqueFormats;

            } catch (ytError) {
                console.error('ytdl-core error:', ytError);
                return res.status(500).json({ error: 'Failed to extract YouTube video information.' });
            }
        } else {
            // For other platforms, inform the user
            return res.status(400).json({ error: `${platform} downloads are currently under maintenance mode. Please try a YouTube link.` });
        }

        if (formats.length === 0) {
            return res.status(400).json({ error: 'No downloadable formats found.' });
        }

        res.json({
            success: true,
            title: title,
            thumbnail: thumbnail,
            duration: 'Auto',
            platform: platform,
            formats: formats
        });

    } catch (error) {
        console.error('Download System Error:', error.message);
        res.status(500).json({ error: 'Failed to process video. Please check the URL and try again later.' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
