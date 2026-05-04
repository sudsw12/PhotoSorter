import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Image } from 'expo-image';
import * as MediaLibrary from 'expo-media-library';
import { Stack, useFocusEffect } from 'expo-router';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Swiper from 'react-native-deck-swiper';

const { width, height } = Dimensions.get('window');

interface Settings {
    mediaType: 'photo' | 'video' | 'both';
    timeFrame: '7days' | '1month' | '1year' | 'all';
}

type ActionHistory = {
    type: 'left' | 'right';
    asset: MediaLibrary.Asset;
};

function VideoCard({ uri, style }: { uri: string, style: any }) {
    const player = useVideoPlayer(uri, player => {
        player.loop = true;
        player.muted = true;
        player.play();
    });

    return (
        <VideoView
            style={style}
            player={player}
            allowsFullscreen={false}
            allowsPictureInPicture={false}
            contentFit="cover"
        />
    );
}

export default function SwipingScreen() {
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [assets, setAssets] = useState<MediaLibrary.Asset[]>([]);
    const [loading, setLoading] = useState(true);
    const [settings, setSettings] = useState<Settings>({ mediaType: 'both', timeFrame: 'all' });
    const [trashedAssets, setTrashedAssets] = useState<MediaLibrary.Asset[]>([]);
    const [keptAssets, setKeptAssets] = useState<MediaLibrary.Asset[]>([]);
    const [history, setHistory] = useState<ActionHistory[]>([]);
    const swiperRef = useRef<Swiper<MediaLibrary.Asset>>(null);
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    useFocusEffect(
        React.useCallback(() => {
            loadSettingsAndAssets();
        }, [])
    );

    const loadSettingsAndAssets = async () => {
        try {
            setLoading(true);
            const data = await AsyncStorage.getItem('settings');
            let currentSettings = { mediaType: 'both', timeFrame: 'all' } as Settings;
            if (data) {
                currentSettings = JSON.parse(data);
                setSettings(currentSettings);
            }

            const trashData = await AsyncStorage.getItem('trashedAssets');
            let savedTrashed: MediaLibrary.Asset[] = [];
            if (trashData) {
                savedTrashed = JSON.parse(trashData);
                setTrashedAssets(savedTrashed);
            }

            const keptData = await AsyncStorage.getItem('keptAssets');
            let savedKept: MediaLibrary.Asset[] = [];
            if (keptData) {
                savedKept = JSON.parse(keptData);
                setKeptAssets(savedKept);
            }

            const { status } = await MediaLibrary.requestPermissionsAsync();
            setHasPermission(status === 'granted');
            if (status !== 'granted') {
                Alert.alert('Permission needed', 'Please allow access to your media Library.');
                setLoading(false);
                return;
            }

            await fetchAssets(currentSettings, savedTrashed, savedKept);
        } catch (e) {
            console.warn(e);
            setLoading(false);
        }
    };

    const fetchAssets = async (currentSettings: Settings, skipTrashed: MediaLibrary.Asset[] = [], skipKept: MediaLibrary.Asset[] = []) => {
        let mediaType: MediaLibrary.MediaTypeValue[] = [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video];
        if (currentSettings.mediaType === 'photo') mediaType = [MediaLibrary.MediaType.photo];
        else if (currentSettings.mediaType === 'video') mediaType = [MediaLibrary.MediaType.video];

        let createdAfter = 0;
        const now = new Date();
        if (currentSettings.timeFrame === '7days') {
            createdAfter = now.setDate(now.getDate() - 7);
        } else if (currentSettings.timeFrame === '1month') {
            createdAfter = now.setMonth(now.getMonth() - 1);
        } else if (currentSettings.timeFrame === '1year') {
            createdAfter = now.setFullYear(now.getFullYear() - 1);
        }

        const fetchOptions: MediaLibrary.AssetsOptions = {
            mediaType,
            first: 100, // Fetch more to account for skipped
            sortBy: [MediaLibrary.SortBy.creationTime],
        };
        if (createdAfter > 0) {
            fetchOptions.createdAfter = createdAfter;
        }

        const result = await MediaLibrary.getAssetsAsync(fetchOptions);

        // Filter out items that are already in the trash or kept
        const skippedIds = new Set([
            ...skipTrashed.map(a => a.id),
            ...skipKept.map(a => a.id)
        ]);
        const filteredAssets = result.assets.filter(a => !skippedIds.has(a.id));

        setAssets(filteredAssets);
        setLoading(false);
    };

    const handleSwipeLeft = async (cardIndex: number) => {
        const asset = assets[cardIndex];
        if (!asset) return;

        const newTrashed = [...trashedAssets, asset];
        setTrashedAssets(newTrashed);
        await AsyncStorage.setItem('trashedAssets', JSON.stringify(newTrashed));
        setHistory(prev => [...prev, { type: 'left', asset }]);
    };

    const handleSwipeRight = async (cardIndex: number) => {
        const asset = assets[cardIndex];
        if (!asset) return;

        const newKept = [...keptAssets, asset];
        setKeptAssets(newKept);
        await AsyncStorage.setItem('keptAssets', JSON.stringify(newKept));
        setHistory(prev => [...prev, { type: 'right', asset }]);
    };

    const handleUndo = async () => {
        if (history.length === 0) return;

        const lastAction = history[history.length - 1];
        setHistory(prev => prev.slice(0, -1));

        if (lastAction.type === 'left') {
            const newTrashed = trashedAssets.filter(a => a.id !== lastAction.asset.id);
            setTrashedAssets(newTrashed);
            await AsyncStorage.setItem('trashedAssets', JSON.stringify(newTrashed));
        } else if (lastAction.type === 'right') {
            const newKept = keptAssets.filter(a => a.id !== lastAction.asset.id);
            setKeptAssets(newKept);
            await AsyncStorage.setItem('keptAssets', JSON.stringify(newKept));
        }

        swiperRef.current?.swipeBack();
    };

    const emptyTrash = () => {
        if (trashedAssets.length === 0) return;
        Alert.alert(
            "Empty Trash",
            `Are you sure you want to permanently delete ${trashedAssets.length} item(s) from your device?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const deleted = await MediaLibrary.deleteAssetsAsync(trashedAssets);
                            if (deleted) {
                                setTrashedAssets([]);
                                await AsyncStorage.removeItem('trashedAssets');
                                setHistory(prev => prev.filter(h => h.type !== 'left'));
                            }
                        } catch (error) {
                            console.warn('Could not delete assets', error);
                        }
                    }
                }
            ]
        );
    };

    const handleFavorite = async (cardIndex: number) => {
        const asset = assets[cardIndex];
        if (!asset) return;
        try {
            // Find or create "PhotoSorterFavorites" album
            const albumName = "PhotoSorterFavorites";
            const existingAlbum = await MediaLibrary.getAlbumAsync(albumName);
            if (existingAlbum) {
                await MediaLibrary.addAssetsToAlbumAsync([asset], existingAlbum, false);
            } else {
                await MediaLibrary.createAlbumAsync(albumName, asset, false);
            }
        } catch (error) {
            console.warn('Could not favorite asset', error);
            Alert.alert('Error', 'Could not favorite this asset.');
        }
    };

    const renderCard = (asset: MediaLibrary.Asset | null, index: number) => {
        if (!asset) return null;
        return (
            <View style={styles.card}>
                {asset.mediaType === 'photo' ? (
                    <Image
                        source={{ uri: asset.uri }}
                        style={styles.media}
                        contentFit="cover"
                    />
                ) : (
                    <VideoCard
                        uri={asset.uri}
                        style={styles.media}
                    />
                )}
                <TouchableOpacity
                    style={styles.favoriteButton}
                    onPress={() => handleFavorite(index)}
                >
                    <Ionicons name="heart" size={36} color="red" />
                </TouchableOpacity>
            </View>
        );
    };

    if (hasPermission === false) {
        return (
            <View style={styles.centered}>
                <Text>No access to media Library.</Text>
            </View>
        );
    }

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: isDark ? '#000' : '#f0f0f0' }]}>
            <Stack.Screen
                options={{
                    headerLeft: () => (
                        <TouchableOpacity onPress={emptyTrash}>
                            <Ionicons name="trash-outline" size={24} color={trashedAssets.length > 0 ? 'red' : (isDark ? 'white' : 'black')} />
                            {trashedAssets.length > 0 && (
                                <View style={{ position: 'absolute', top: -5, right: -10, backgroundColor: 'red', borderRadius: 10, minWidth: 16, height: 16, justifyContent: 'center', alignItems: 'center' }}>
                                    <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold', paddingHorizontal: 4 }}>
                                        {trashedAssets.length}
                                    </Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    ),
                    headerRight: () => (
                        <TouchableOpacity onPress={handleUndo} disabled={history.length === 0}>
                            <Ionicons name="arrow-undo" size={24} color={history.length === 0 ? 'gray' : (isDark ? 'white' : 'black')} />
                        </TouchableOpacity>
                    )
                }}
            />
            {assets.length === 0 ? (
                <View style={styles.centered}>
                    <Text style={{ color: isDark ? '#fff' : '#000' }}>No media found for your current settings.</Text>
                </View>
            ) : (
                <View style={{ flex: 1 }}>
                    <View style={[StyleSheet.absoluteFill, styles.centered]}>
                        <Text style={{ color: isDark ? '#fff' : '#000', fontSize: 18, fontWeight: 'bold' }}>No photos left.</Text>
                    </View>
                    <Swiper
                        ref={swiperRef}
                        cards={assets}
                        renderCard={renderCard}
                        onSwipedLeft={handleSwipeLeft}
                        onSwipedRight={handleSwipeRight}
                        cardIndex={0}
                        backgroundColor={'transparent'}
                        stackSize={3}
                        stackSeparation={15}
                        overlayLabels={{
                            left: {
                                title: 'TRASH',
                                style: {
                                    label: { backgroundColor: 'red', color: 'white', fontSize: 24, padding: 10, borderRadius: 10, overflow: 'hidden' },
                                    wrapper: { flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-start', marginTop: 30, marginLeft: -30 }
                                }
                            },
                            right: {
                                title: 'KEEP',
                                style: {
                                    label: { backgroundColor: 'green', color: 'white', fontSize: 24, padding: 10, borderRadius: 10, overflow: 'hidden' },
                                    wrapper: { flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', marginTop: 30, marginLeft: 30 }
                                }
                            }
                        }}
                        animateOverlayLabelsOpacity
                        animateCardOpacity
                    />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    card: {
        width: width * 0.9,
        height: height * 0.7,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
        marginTop: 20,
        alignSelf: 'center',
    },
    media: {
        width: '100%',
        height: '100%',
    },
    favoriteButton: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        borderRadius: 30,
        width: 60,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
    }
});
