import { useColorScheme } from '@/hooks/use-color-scheme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function SettingsScreen() {
    const [mediaType, setMediaType] = useState('both');
    const [timeFrame, setTimeFrame] = useState('all');
    const router = useRouter();
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    useEffect(() => {
        AsyncStorage.getItem('settings').then((data) => {
            if (data) {
                const parsed = JSON.parse(data);
                setMediaType(parsed.mediaType || 'both');
                setTimeFrame(parsed.timeFrame || 'all');
            }
        });
    }, []);

    const saveSettings = async (newMediaType: string, newTimeFrame: string) => {
        setMediaType(newMediaType);
        setTimeFrame(newTimeFrame);
        await AsyncStorage.setItem('settings', JSON.stringify({
            mediaType: newMediaType,
            timeFrame: newTimeFrame
        }));
    };

    const textColor = isDark ? '#fff' : '#000';
    const bgColor = isDark ? '#000' : '#fff';

    return (
        <View style={[styles.container, { backgroundColor: bgColor }]}>
            <Text style={[styles.header, { color: textColor }]}>Media Type</Text>
            <View style={styles.optionRow}>
                <TouchableOpacity
                    style={[styles.button, mediaType === 'photo' && styles.buttonActive]}
                    onPress={() => saveSettings('photo', timeFrame)}
                >
                    <Text style={[styles.buttonText, mediaType === 'photo' && styles.buttonTextActive]}>Photos</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.button, mediaType === 'video' && styles.buttonActive]}
                    onPress={() => saveSettings('video', timeFrame)}
                >
                    <Text style={[styles.buttonText, mediaType === 'video' && styles.buttonTextActive]}>Videos</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.button, mediaType === 'both' && styles.buttonActive]}
                    onPress={() => saveSettings('both', timeFrame)}
                >
                    <Text style={[styles.buttonText, mediaType === 'both' && styles.buttonTextActive]}>Both</Text>
                </TouchableOpacity>
            </View>

            <Text style={[styles.header, { color: textColor, marginTop: 40 }]}>Time Frame</Text>
            <View style={styles.optionRow}>
                <TouchableOpacity
                    style={[styles.button, timeFrame === '7days' && styles.buttonActive]}
                    onPress={() => saveSettings(mediaType, '7days')}
                >
                    <Text style={[styles.buttonText, timeFrame === '7days' && styles.buttonTextActive]}>7 Days</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.button, timeFrame === '1month' && styles.buttonActive]}
                    onPress={() => saveSettings(mediaType, '1month')}
                >
                    <Text style={[styles.buttonText, timeFrame === '1month' && styles.buttonTextActive]}>1 Month</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.button, timeFrame === 'all' && styles.buttonActive]}
                    onPress={() => saveSettings(mediaType, 'all')}
                >
                    <Text style={[styles.buttonText, timeFrame === 'all' && styles.buttonTextActive]}>All Time</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    header: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    optionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 10,
    },
    button: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#007AFF',
        flex: 1,
        alignItems: 'center',
        minWidth: '30%',
    },
    buttonActive: {
        backgroundColor: '#007AFF',
    },
    buttonText: {
        color: '#007AFF',
        fontWeight: '600',
    },
    buttonTextActive: {
        color: '#fff',
    },
});
